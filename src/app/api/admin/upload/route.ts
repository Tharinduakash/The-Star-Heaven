import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { isAllowedImage, saveImage } from "@/lib/server/media";
import { audit, clientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/server/security";

/**
 * Image upload for the admin panel. Signed-in admin only, same-origin only,
 * 5 MB max, and the file type is checked from its actual bytes (not the name
 * or the browser's claim). SVG is refused because it can carry scripts.
 * Every image is converted to WebP and stored in the database.
 */
const MAX_BYTES = 5 * 1024 * 1024;
const noStore = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: noStore });

export async function POST(req: Request) {
  if (!(await isSameOrigin())) return fail(403, "Forbidden");
  const admin = await getAdmin();
  if (!admin) return fail(401, "Please sign in again.");
  if (!(await rateLimit(`upload:${admin.id}`, 60, 3600))) return fail(429, "Too many uploads. Try again later.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 64_000) return fail(413, "Images must be 5 MB or smaller.");

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    return fail(400, "Invalid upload");
  }
  if (!file) return fail(400, "No file received");
  if (file.size > MAX_BYTES) return fail(413, "Images must be 5 MB or smaller.");

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!isAllowedImage(bytes)) return fail(415, "Only JPG, PNG, WebP, AVIF or GIF images are allowed.");

  let saved;
  try {
    saved = await saveImage(bytes);
  } catch (err) {
    console.error("[upload] could not store image:", (err as Error).message);
    return fail(422, "That image couldn't be processed. Try saving it again as a JPG or PNG.");
  }
  const { url } = saved;

  await audit(admin.id, "media.uploaded", { url, bytes: saved.bytes }, hashIp(await clientIp()));
  return NextResponse.json({ url }, { status: 201, headers: noStore });
}
