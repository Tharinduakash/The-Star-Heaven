"use client";

/**
 * Unsplash's CDN (imgix) resizes and serves modern formats itself, so we ask it
 * for the exact width Next.js wants instead of proxying through the optimizer.
 * Local images (e.g. /public/salon.jpg) are returned as-is; if you later host
 * the salon's own photos elsewhere, add a branch for that host here.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  }
  return src;
}
