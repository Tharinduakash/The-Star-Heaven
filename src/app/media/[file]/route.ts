import { isDatabaseConfigured } from "@/lib/server/db";
import { readImage } from "@/lib/server/media";

/**
 * Serves website images from the database: /media/<id>.webp?w=<width>.
 * Ids are content hashes, so browsers and the CDN may keep them forever.
 */
export async function GET(req: Request, { params }: { params: Promise<{ file: string }> }) {
  const id = /^([a-f0-9]{32})\.webp$/.exec((await params).file)?.[1];
  if (!id || !isDatabaseConfigured()) return new Response("Not found", { status: 404 });

  const requested = Number(new URL(req.url).searchParams.get("w"));
  const width = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 10_000) : 10_000;
  const data = await readImage(id, width);
  if (!data) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(data.length),
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
