import { NextResponse } from "next/server";
import { reviewLimits } from "@/lib/reviews";
import { getSiteContent } from "@/lib/server/content";
import { isDatabaseConfigured } from "@/lib/server/db";
import { isAllowedImage } from "@/lib/server/media";
import { createReview, reviewInputSchema } from "@/lib/server/reviews";
import { clientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/server/security";

/**
 * Public endpoint for the review form. Same-origin only, rate-limited, and
 * every field and photo is checked. Reviews are saved as "pending": nothing
 * sent here is visible on the website until the owner approves it.
 */
const MAX_BODY = (reviewLimits.before + reviewLimits.after) * reviewLimits.photoBytes + 50_000;
const noStore = { "Cache-Control": "no-store" };
const fail = (status: number, error: string, field?: string) => NextResponse.json({ error, field }, { status, headers: noStore });
const tooBig = "Those photos are too large. Please choose smaller ones.";

export async function POST(req: Request) {
  if (!isDatabaseConfigured() || !process.env.DATA_ENCRYPTION_KEY) return fail(503, "Online reviews are not set up yet. Please send us your review on WhatsApp.");
  if (!(await isSameOrigin())) return fail(403, "Forbidden");
  if (!req.headers.get("content-type")?.startsWith("multipart/form-data")) return fail(415, "Expected a form");
  // Without a declared length the size can't be checked before reading the body.
  const length = Number(req.headers.get("content-length"));
  if (!length) return fail(411, "Invalid request");
  if (length > MAX_BODY) return fail(413, tooBig);

  const ipHash = hashIp(await clientIp());
  if (!(await rateLimit(`review:try:${ipHash}`, 10, 15 * 60))) return fail(429, "Too many attempts. Please try again in a few minutes.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "Invalid request");
  }

  // Honeypot: real visitors never see or fill this field.
  if (form.get("website")) return NextResponse.json({ ok: true }, { status: 201, headers: noStore });

  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : "";
  };
  const parsed = reviewInputSchema.safeParse({ name: text("name"), serviceId: text("serviceId"), rating: text("rating"), quote: text("quote"), consent: text("consent") });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(400, issue.message, String(issue.path[0] ?? ""));
  }
  const { name, serviceId, rating, quote } = parsed.data;

  const { services } = await getSiteContent();
  const service = services.find((s) => s.id === serviceId);
  if (serviceId && !service) return fail(400, "Please choose a service from the list.", "serviceId");

  const photos: Record<"before" | "after", Buffer[]> = { before: [], after: [] };
  for (const kind of ["before", "after"] as const) {
    const files = form.getAll(kind);
    if (files.length > reviewLimits[kind]) return fail(400, "Too many photos.", kind);
    for (const f of files) {
      if (!(f instanceof File)) return fail(400, "Invalid photo.", kind);
      if (f.size > reviewLimits.photoBytes) return fail(413, tooBig, kind);
      const bytes = Buffer.from(await f.arrayBuffer());
      if (!isAllowedImage(bytes)) return fail(415, "Photos must be JPG, PNG or WebP.", kind);
      photos[kind].push(bytes);
    }
  }

  // Per visitor, then a ceiling for the whole site so nobody can fill the database.
  if (!(await rateLimit(`review:ip:${ipHash}`, 3, 86_400))) return fail(429, "You've already sent a few reviews today. Thank you! Please try again tomorrow.");
  if (!(await rateLimit("review:all", 100, 86_400))) return fail(429, "We can't take more reviews today. Please try again tomorrow.");

  try {
    await createReview({ name, service: service?.name ?? "", rating, quote, ...photos }, ipHash);
  } catch (err) {
    console.error("[reviews] could not save:", (err as Error).message);
    return fail(422, "We couldn't save your review. Please try again, or try different photos.");
  }
  return NextResponse.json({ ok: true }, { status: 201, headers: noStore });
}
