import "server-only";
import { randomBytes } from "node:crypto";
import type postgres from "postgres";
import { z } from "zod";
import { decrypt, encrypt } from "./crypto";
import { sql } from "./db";
import { base32Encode } from "./totp";

/**
 * Booking requests. The client's personal details (name, phone, email,
 * notes) are encrypted as one AES-256-GCM blob; only the non-personal
 * fields needed for sorting and filtering are stored in the clear.
 */

export const bookingStatuses = ["new", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

/** What the public booking form may send. Anything else is rejected. */
export const bookingInputSchema = z.object({
  serviceId: z.string().trim().min(1).max(48),
  stylistId: z.string().trim().min(1).max(48),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]+$/)
    .refine((v) => {
      const d = v.replace(/\D/g, "").length;
      return d >= 7 && d <= 15;
    }),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)),
  notes: z.string().trim().max(500),
});
export type BookingInput = z.infer<typeof bookingInputSchema>;

type Personal = Pick<BookingInput, "name" | "phone" | "email" | "notes">;

export type BookingRecord = {
  id: string;
  reference: string;
  status: BookingStatus;
  serviceId: string;
  stylistId: string;
  date: string;
  time: string;
  createdAt: Date;
  updatedAt: Date;
  adminNote: string;
} & Personal;

const newReference = () => `TSH-${base32Encode(randomBytes(5)).slice(0, 7)}`;

export async function createBooking(input: BookingInput, ipHash: string): Promise<string> {
  const personal: Personal = { name: input.name, phone: input.phone, email: input.email, notes: input.notes };
  const reference = newReference();
  await sql()`insert into bookings (reference, service_id, stylist_id, appointment_date, appointment_time, payload_enc, ip_hash)
    values (${reference}, ${input.serviceId}, ${input.stylistId}, ${input.date}, ${input.time},
            ${encrypt(JSON.stringify(personal), "booking")}, ${ipHash})`;
  return reference;
}

type Row = {
  id: string;
  reference: string;
  status: BookingStatus;
  service_id: string;
  stylist_id: string;
  appointment_date: string;
  appointment_time: string;
  payload_enc: string;
  admin_note_enc: string | null;
  created_at: Date;
  updated_at: Date;
};

function toRecord(r: Row): BookingRecord {
  let personal: Personal = { name: "[unreadable]", phone: "", email: "", notes: "" };
  try {
    personal = JSON.parse(decrypt(r.payload_enc, "booking"));
  } catch {
    console.error(`[bookings] could not decrypt ${r.reference} — was DATA_ENCRYPTION_KEY changed?`);
  }
  let adminNote = "";
  try {
    adminNote = r.admin_note_enc ? decrypt(r.admin_note_enc, "booking-note") : "";
  } catch {}
  return {
    id: r.id,
    reference: r.reference,
    status: r.status,
    serviceId: r.service_id,
    stylistId: r.stylist_id,
    date: r.appointment_date,
    time: r.appointment_time,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    adminNote,
    ...personal,
  };
}

const cols = (db: postgres.Sql) => db`id, reference, status, service_id, stylist_id, to_char(appointment_date, 'YYYY-MM-DD') as appointment_date,
  appointment_time, payload_enc, admin_note_enc, created_at, updated_at`;

/** Callers must have checked requireAdmin(). */
export async function listBookings(opts: { status?: BookingStatus; page?: number; pageSize?: number }) {
  const db = sql();
  const pageSize = Math.min(opts.pageSize ?? 25, 100);
  const page = Math.max(1, opts.page ?? 1);
  const where = opts.status ? db`where status = ${opts.status}` : db``;
  const rows = await db<Row[]>`select ${cols(db)} from bookings ${where}
    order by created_at desc limit ${pageSize} offset ${(page - 1) * pageSize}`;
  const [{ total }] = await db<{ total: number }[]>`select count(*)::int as total from bookings ${where}`;
  return { bookings: rows.map(toRecord), total, page, pageSize };
}

export async function bookingCounts() {
  const rows = await sql()<{ status: BookingStatus; n: number }[]>`select status, count(*)::int as n from bookings group by status`;
  const counts: Record<BookingStatus, number> = { new: 0, confirmed: 0, completed: 0, cancelled: 0 };
  for (const r of rows) counts[r.status] = r.n;
  return counts;
}

export async function updateBooking(id: string, status: BookingStatus, adminNote: string) {
  const note = adminNote.trim().slice(0, 1000);
  const rows = await sql()`update bookings set status = ${status},
      admin_note_enc = ${note ? encrypt(note, "booking-note") : null}, updated_at = now()
    where id = ${id} returning reference`;
  return rows[0]?.reference as string | undefined;
}

export async function deleteBooking(id: string) {
  const rows = await sql()`delete from bookings where id = ${id} returning reference`;
  return rows[0]?.reference as string | undefined;
}

/** Permanently removes finished requests older than `days` (data minimisation). */
export async function purgeBookings(days: number) {
  const rows = await sql()`delete from bookings
    where status in ('completed','cancelled') and updated_at < now() - make_interval(days => ${days}) returning id`;
  return rows.length;
}
