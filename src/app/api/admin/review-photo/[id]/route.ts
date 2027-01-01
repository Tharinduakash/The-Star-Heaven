import { z } from "zod";
import { getAdmin } from "@/lib/server/auth";
import { readReviewPhoto } from "@/lib/server/reviews";

/** Photos of reviews that may not be public yet: signed-in owner only, never cached. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await getAdmin())) return new Response("Please sign in.", { status: 401, headers });
  const id = z.uuid().safeParse((await params).id);
  const data = id.success ? await readReviewPhoto(id.data) : null;
  if (!data) return new Response("Not found", { status: 404, headers });
  return new Response(new Uint8Array(data), { headers: { ...headers, "Content-Type": "image/webp", "Content-Length": String(data.length) } });
}
