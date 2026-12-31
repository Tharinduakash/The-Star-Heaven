import { NextResponse } from "next/server";
import { ANY_STYLIST } from "@/lib/booking";
import { bookingInputSchema, createBooking } from "@/lib/server/bookings";
import { getSiteContent } from "@/lib/server/content";
import { isDatabaseConfigured } from "@/lib/server/db";
import { clientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/server/security";

/**
 * Public endpoint for the booking form. Accepts only same-origin JSON,
 * rate-limits per IP, validates every field, and stores the client's
 * details encrypted. It never returns stored data.
 */
const noStore = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: noStore });

export async function POST(req: Request) {
  if (!isDatabaseConfigured() || !process.env.DATA_ENCRYPTION_KEY) return fail(503, "Online booking is not set up yet.");
  if (!(await isSameOrigin())) return fail(403, "Forbidden");
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail(415, "Expected JSON");
  if (Number(req.headers.get("content-length") ?? 0) > 8_000) return fail(413, "Request too large");

  const ipHash = hashIp(await clientIp());
  if (!(await rateLimit(`booking:ip:${ipHash}`, 5, 15 * 60)) || !(await rateLimit(`booking:ipday:${ipHash}`, 20, 86400))) {
    return fail(429, "Too many requests. Please message us on WhatsApp instead.");
  }

  let body: unknown;
  try {
    const text = await req.text();
    if (text.length > 8_000) return fail(413, "Request too large");
    body = JSON.parse(text);
  } catch {
    return fail(400, "Invalid request");
  }

  // Honeypot: real visitors never see or fill this field.
  if (body && typeof body === "object" && "website" in body && (body as { website?: unknown }).website) {
    return NextResponse.json({ reference: "TSH-RECEIVED" }, { status: 201, headers: noStore });
  }

  const parsed = bookingInputSchema.safeParse(body);
  if (!parsed.success) return fail(400, "Some details are missing or invalid.");
  const input = parsed.data;

  const { services, stylists, settings } = await getSiteContent();
  if (!services.some((s) => s.id === input.serviceId)) return fail(400, "Please choose a service.");
  if (input.stylistId !== ANY_STYLIST && !stylists.some((s) => s.id === input.stylistId)) return fail(400, "Please choose a stylist.");

  const day = Date.parse(`${input.date}T00:00:00Z`);
  const today = Date.parse(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  if (Number.isNaN(day) || day < today - 86_400_000 || day > today + (settings.booking.maxDaysAhead + 1) * 86_400_000) {
    return fail(400, "Please choose a date within the booking window.");
  }
  if (settings.hours[new Date(day).getUTCDay()].closed) return fail(400, "The salon is closed on that day.");

  const reference = await createBooking(input, ipHash);
  return NextResponse.json({ reference }, { status: 201, headers: noStore });
}
