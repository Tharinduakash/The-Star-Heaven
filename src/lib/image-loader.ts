"use client";

/**
 * Unsplash's CDN (imgix) resizes and serves modern formats itself, so we ask it
 * for the exact width Next.js wants instead of proxying through the optimizer.
 * Images in the database (/media/…) are stored at several widths, so we ask
 * for the one that fits. Other local images are returned as-is.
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
  // Images stored in the database. Next.js only knows the frame's width, but tall
  // frames crop the photo's sides, so ask for extra width to stay sharp.
  if (src.startsWith("/media/")) return `${src}?w=${Math.ceil(width * 1.5)}`;
  return src;
}
