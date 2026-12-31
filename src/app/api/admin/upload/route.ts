import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { randomToken } from "@/lib/server/crypto";
import { audit, clientIp, hashIp, isSameOrigin, rateLimit } from "@/lib/server/security";

/**
 * Image upload for the admin panel. Signed-in admin only, same-origin only,
 * 5 MB max, and the file type is checked from its actual bytes (not the name
 * or the browser's claim). SVG is refused because it can carry scripts.
 */
const MAX_BYTES = 5 * 1024 * 1024;
const noStore = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: noStore });

function sniff(b: Buffer): { ext: string; type: string } | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png", type: "image/png" };
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (b.toString("ascii", 4, 12) === "ftypavif") return { ext: "avif", type: "image/avif" };
  if (b.toString("ascii", 0, 6) === "GIF87a" || b.toString("ascii", 0, 6) === "GIF89a") return { ext: "gif", type: "image/gif" };
  return null;
}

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
  const kind = sniff(bytes);
  if (!kind) return fail(415, "Only JPG, PNG, WebP, AVIF or GIF images are allowed.");

  const name = `${new Date().toISOString().slice(0, 10)}-${randomToken(9)}.${kind.ext}`;
  let url: string;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`uploads/${name}`, bytes, { access: "public", contentType: kind.type, addRandomSuffix: false });
    url = blob.url;
  } else if (process.env.NODE_ENV !== "production") {
    // Local development only: save into /public/uploads.
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), bytes);
    url = `/uploads/${name}`;
  } else {
    return fail(503, "Image storage isn't set up. Connect Vercel Blob to this project.");
  }

  await audit(admin.id, "media.uploaded", { url, bytes: bytes.length }, hashIp(await clientIp()));
  return NextResponse.json({ url }, { status: 201, headers: noStore });
}
