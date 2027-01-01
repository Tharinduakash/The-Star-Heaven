import { dayNames } from "@/config/site";
import type { Service, Settings, Stylist } from "@/content/schema";

export const ANY_STYLIST = "any";

export type BookingRequest = {
  serviceId: string;
  stylistId: string; // ANY_STYLIST or a stylist id
  date: string; // YYYY-MM-DD (local)
  time: string; // HH:MM
  name: string;
  phone: string;
  email: string;
  notes: string;
};

export type BookingResult = {
  mode: "demo" | "live";
  reference: string;
};

/* ───────────── Dates & slots ───────────── */

export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fromISODate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const fromMinutes = (mins: number) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
};

export const formatDateLong = (iso: string) =>
  fromISODate(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const isClosed = (settings: Settings, d: Date) => settings.hours[d.getDay()].closed;

/**
 * Candidate start times for a day, based on opening hours and service length.
 * Without a booking backend we cannot know real availability, so these are
 * *requestable* times; the salon confirms the final slot.
 * `now` must be passed in (it is read on the client after mount).
 */
export function getTimeSlots(settings: Settings, dateISO: string, serviceMinutes: number, now: Date): string[] {
  const date = fromISODate(dateISO);
  const hours = settings.hours[date.getDay()];
  if (hours.closed) return [];
  const open = toMinutes(hours.open);
  const close = toMinutes(hours.close);
  const step = settings.booking.slotIntervalMinutes;
  const isToday = toISODate(now) === dateISO;
  const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + settings.booking.minLeadMinutes : 0;

  const slots: string[] = [];
  for (let t = open; t + Math.min(serviceMinutes, close - open) <= close; t += step) {
    if (t >= earliest) slots.push(fromMinutes(t));
  }
  return slots;
}

export function groupSlots(slots: string[]) {
  return {
    Morning: slots.filter((s) => toMinutes(s) < 12 * 60),
    Afternoon: slots.filter((s) => toMinutes(s) >= 12 * 60 && toMinutes(s) < 17 * 60),
    Evening: slots.filter((s) => toMinutes(s) >= 17 * 60),
  };
}

export function openingHoursList(settings: Settings) {
  // Monday first
  return [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const h = settings.hours[d];
    return {
      index: d,
      day: dayNames[d],
      hours: h.closed ? "Closed" : `${formatTime(h.open)} - ${formatTime(h.close)}`,
    };
  });
}

/** The salon's own time zone, so "open now" is right wherever the visitor is. */
export const SALON_TIME_ZONE = "Asia/Colombo";

/** Whether the salon is open at `now`, with a short label such as "Open until 7:00 PM". */
export function openStatus(settings: Settings, now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: SALON_TIME_ZONE, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const today = dayNames.indexOf(parts.weekday);
  const mins = Number(parts.hour) * 60 + Number(parts.minute);
  const h = settings.hours[today];
  if (!h.closed && mins >= toMinutes(h.open) && mins < toMinutes(h.close)) return { open: true, today, label: `Open until ${formatTime(h.close)}` };
  if (!h.closed && mins < toMinutes(h.open)) return { open: false, today, label: `Opens today at ${formatTime(h.open)}` };
  for (let i = 1; i <= 7; i++) {
    const d = (today + i) % 7;
    const next = settings.hours[d];
    if (!next.closed) return { open: false, today, label: `Opens ${i === 1 ? "tomorrow" : dayNames[d]} at ${formatTime(next.open)}` };
  }
  return { open: false, today, label: "Closed" };
}

/** False for empty links and bare home pages such as https://instagram.com, which lead nowhere useful. */
export function isRealLink(url: string) {
  try {
    const u = new URL(url);
    return u.pathname.length > 1 || u.search.length > 1;
  } catch {
    return false;
  }
}

/* ───────────── Validation ───────────── */

export type DetailErrors = Partial<Record<"name" | "phone" | "email", string>>;

export function validateDetails(r: Pick<BookingRequest, "name" | "phone" | "email">): DetailErrors {
  const errors: DetailErrors = {};
  if (r.name.trim().length < 2) errors.name = "Please enter your full name.";
  const digits = r.phone.replace(/[^\d]/g, "");
  if (!r.phone.trim()) errors.phone = "Please enter a phone number so we can confirm.";
  else if (digits.length < 7 || digits.length > 15 || !/^[+\d\s()-]+$/.test(r.phone.trim()))
    errors.phone = "Please enter a valid phone number.";
  if (r.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email.trim()))
    errors.email = "That email address doesn't look right.";
  return errors;
}

/* ───────────── WhatsApp handoff ───────────── */

export function whatsappLink(settings: Settings, message: string) {
  const number = settings.contact.whatsapp.replace(/[^\d]/g, "");
  // Without a configured number, wa.me lets the user pick the chat to send to.
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function bookingMessage(
  settings: Settings,
  r: BookingRequest,
  service: Service | undefined,
  stylist: Stylist | undefined,
  reference?: string,
) {
  const lines = [
    `Hello ${settings.brand.name}! I'd like to request an appointment.`,
    "",
    `• Service: ${service?.name ?? "-"}`,
    `• Stylist: ${stylist ? stylist.role : "Any available stylist"}`,
    `• Date: ${formatDateLong(r.date)}`,
    `• Time: ${formatTime(r.time)}`,
    `• Name: ${r.name.trim()}`,
    `• Phone: ${r.phone.trim()}`,
  ];
  if (r.email.trim()) lines.push(`• Email: ${r.email.trim()}`);
  if (r.notes.trim()) lines.push(`• Notes: ${r.notes.trim()}`);
  if (reference) lines.push("", `Request ref: ${reference}`);
  lines.push("", "Please confirm availability. Thank you!");
  return lines.join("\n");
}

/* ───────────── Submission ───────────── */

/**
 * Sends the request to this site's own booking API (/api/bookings), which
 * stores it encrypted for the admin panel. If online booking isn't set up
 * yet (no database), the site falls back to the WhatsApp hand-off.
 */
export async function submitBookingRequest(r: BookingRequest & { website?: string }): Promise<BookingResult> {
  const localRef = `REQ-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  let res: Response;
  try {
    res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(r),
      credentials: "same-origin",
    });
  } catch {
    return { mode: "demo", reference: localRef };
  }
  if (res.status === 503) return { mode: "demo", reference: localRef };
  const data = (await res.json().catch(() => ({}))) as { reference?: string; error?: string };
  if (!res.ok) throw new Error(data.error ?? "The booking service could not take your request.");
  return { mode: "live", reference: data.reference ?? localRef };
}
