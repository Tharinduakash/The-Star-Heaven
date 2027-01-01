"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { contentSchemas, isContentKey } from "@/content/schema";
import { changePassword, login, logout, requireAdmin, revokeOtherSessions } from "@/lib/server/auth";
import { bookingStatuses, deleteBooking, purgeBookings, updateBooking } from "@/lib/server/bookings";
import { CONTENT_TAG, saveSection } from "@/lib/server/content";
import { approveReview, unpublishReview } from "@/lib/server/reviews";
import { audit, clientIp, hashIp } from "@/lib/server/security";

/**
 * Every action re-checks the admin session itself (requireAdmin) - Server
 * Actions are public POST endpoints, so the page around them is not a guard.
 * Inputs are validated with zod; errors never echo stored data.
 */

export type FormState = { error?: string; ok?: boolean; message?: string };

/* ───────────── auth ───────────── */

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  const code = String(form.get("code") ?? "");
  if (!email || !password || !code) return { error: "Enter your email, password and authenticator code." };
  const res = await login(email, password, code);
  if (!res.ok) return { error: res.error };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const code = String(form.get("code") ?? "");
  if (next !== confirm) return { error: "The new passwords don't match." };
  const res = await changePassword(admin, current, next, code);
  if (!res.ok) return { error: res.error };
  redirect("/admin/login?changed=1");
}

export async function revokeSessionsAction(): Promise<FormState> {
  const admin = await requireAdmin();
  await revokeOtherSessions(admin);
  return { ok: true, message: "All other devices have been signed out." };
}

/* ───────────── content ───────────── */

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string; issues?: { path: string; message: string }[] };

export async function saveContentAction(key: string, data: unknown): Promise<SaveResult> {
  const admin = await requireAdmin();
  if (!isContentKey(key)) return { ok: false, error: "Unknown section." };
  // Reject absurd payloads before parsing (the schemas also cap every field).
  if (JSON.stringify(data ?? null).length > 400_000) return { ok: false, error: "That section is too large to save." };

  const parsed = contentSchemas[key].safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      issues: parsed.error.issues.slice(0, 50).map((i) => ({ path: i.path.join("."), message: i.message })),
    };
  }
  await saveSection(key, parsed.data, admin.id);
  await audit(admin.id, "content.saved", { section: key }, hashIp(await clientIp()));
  updateTag(CONTENT_TAG);
  return { ok: true, savedAt: new Date().toISOString() };
}

/* ───────────── bookings ───────────── */

const bookingUpdate = z.object({
  id: z.uuid(),
  status: z.enum(bookingStatuses),
  note: z.string().max(1000),
});

export async function updateBookingAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = bookingUpdate.safeParse({ id: form.get("id"), status: form.get("status"), note: form.get("note") ?? "" });
  if (!parsed.success) return { error: "Invalid update." };
  const ref = await updateBooking(parsed.data.id, parsed.data.status, parsed.data.note);
  if (!ref) return { error: "That booking no longer exists." };
  await audit(admin.id, "booking.updated", { reference: ref, status: parsed.data.status }, hashIp(await clientIp()));
  return { ok: true, message: "Saved." };
}

export async function deleteBookingAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return { error: "Invalid request." };
  if (form.get("confirm") !== "DELETE") return { error: "Type DELETE to confirm." };
  const ref = await deleteBooking(id.data);
  if (ref) await audit(admin.id, "booking.deleted", { reference: ref }, hashIp(await clientIp()));
  redirect("/admin/bookings?deleted=1");
}

export async function purgeBookingsAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const days = z.coerce.number().int().min(30).max(3650).safeParse(form.get("days"));
  if (!days.success) return { error: "Choose at least 30 days." };
  const n = await purgeBookings(days.data);
  await audit(admin.id, "booking.purged", { days: days.data, count: n }, hashIp(await clientIp()));
  return { ok: true, message: `${n} finished booking${n === 1 ? "" : "s"} permanently deleted.` };
}

/* ───────────── client reviews ───────────── */

export async function reviewAction(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = z.object({ id: z.uuid(), action: z.enum(["approve", "hide", "delete"]) }).safeParse({ id: form.get("id"), action: form.get("action") });
  if (!parsed.success) return { error: "Invalid request." };
  const { id, action } = parsed.data;
  if (action === "delete" && form.get("confirm") !== "DELETE") return { error: "Type DELETE to confirm." };

  const found = action === "approve" ? await approveReview(id) : await unpublishReview(id, action);
  if (!found) return { error: "That review no longer exists." };
  await audit(admin.id, `review.${{ approve: "approved", hide: "hidden", delete: "deleted" }[action]}`, { review: id }, hashIp(await clientIp()));
  updateTag(CONTENT_TAG);
  return { ok: true };
}
