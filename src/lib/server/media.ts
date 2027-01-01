import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { sql } from "./db";

/**
 * Website images, stored in Postgres as WebP. Each picture is kept at several
 * widths so phones download a small file and large screens a sharp one.
 * The id is a hash of the largest file, so a URL's content never changes and
 * can be cached forever, and uploading the same photo twice stores it once.
 */
export const MEDIA_WIDTHS = [128, 384, 640, 828, 1200, 1920];
const QUALITY = 86;
/** Refuse "decompression bombs": small files that unpack to enormous images. */
const MAX_PIXELS = 60_000_000;

/** Checks a file's actual bytes (not its name). SVG is refused because it can carry scripts. */
export function isAllowedImage(b: Buffer): boolean {
  if (b.length < 12) return false;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true;
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true;
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return true;
  if (b.toString("ascii", 4, 12) === "ftypavif") return true;
  if (b.toString("ascii", 0, 6) === "GIF87a" || b.toString("ascii", 0, 6) === "GIF89a") return true;
  return false;
}

/** One clean WebP copy of a client's photo: rotated upright, no metadata (including GPS). */
export const cleanPhoto = (input: Buffer) =>
  sharp(input, { limitInputPixels: MAX_PIXELS })
    .autoOrient()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88, smartSubsample: true })
    .toBuffer();

export type StoredMedia = { url: string; width: number; height: number; bytes: number };

/** Converts any supported image to WebP and saves it. Throws if the file can't be decoded. */
export async function saveImage(input: Buffer): Promise<StoredMedia> {
  const { autoOrient } = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
  const largest = Math.min(autoOrient.width, MEDIA_WIDTHS[MEDIA_WIDTHS.length - 1]);
  const widths = [...MEDIA_WIDTHS.filter((w) => w < largest), largest];

  // Every size is made straight from the original, so quality is lost only once.
  // The camera's rotation is applied; metadata (including GPS) is dropped.
  const variants: { width: number; height: number; data: Buffer }[] = [];
  for (const width of widths) {
    const { data, info } = await sharp(input, { limitInputPixels: MAX_PIXELS })
      .autoOrient()
      .resize({ width })
      .webp({ quality: QUALITY, smartSubsample: true })
      .toBuffer({ resolveWithObject: true });
    variants.push({ width: info.width, height: info.height, data });
  }

  const top = variants[variants.length - 1];
  const id = createHash("sha256").update(top.data).digest("hex").slice(0, 32);
  await sql().begin(async (tx) => {
    await tx`insert into media (id, width, height) values (${id}, ${top.width}, ${top.height}) on conflict (id) do nothing`;
    // Sent as base64: the driver's default hex encoding would double the upload.
    for (const v of variants) {
      await tx`insert into media_files (media_id, width, data) values (${id}, ${v.width}, decode(${v.data.toString("base64")}, 'base64'))
        on conflict (media_id, width) do nothing`;
    }
  });
  return { url: `/media/${id}.webp`, width: top.width, height: top.height, bytes: variants.reduce((n, v) => n + v.data.length, 0) };
}

/** Errors that mean "couldn't reach the database", where trying again is safe and usually works. */
const CONNECTION_ERRORS = new Set(["CONNECT_TIMEOUT", "CONNECTION_CLOSED", "CONNECTION_ENDED", "CONNECTION_DESTROYED", "ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "EAI_AGAIN"]);
const ATTEMPTS = 3;

/**
 * Recently served images, kept in memory so the same file isn't fetched from the
 * database again and again. Never stale: an id is a hash of its content.
 */
const CACHE_LIMIT = 48 * 1024 * 1024;
const cache = new Map<string, Buffer>();
let cacheBytes = 0;
const loading = new Map<string, Promise<Buffer | null>>();

function remember(key: string, data: Buffer) {
  cache.set(key, data);
  cacheBytes += data.length;
  for (const [oldest, old] of cache) {
    if (cacheBytes <= CACHE_LIMIT) break;
    cache.delete(oldest);
    cacheBytes -= old.length;
  }
}

/** Drops deleted images from this server's memory. */
export function forgetImages(ids: string[]) {
  for (const [key, data] of cache) {
    if (!ids.some((id) => key.startsWith(`${id}:`))) continue;
    cache.delete(key);
    cacheBytes -= data.length;
  }
}

/** The smallest stored size that is at least `width` wide, or the largest one. */
export async function readImage(id: string, width: number): Promise<Buffer | null> {
  // Widths that resolve to the same stored size share one entry.
  const key = `${id}:${MEDIA_WIDTHS.find((w) => w >= width) ?? "max"}`;
  const hit = cache.get(key);
  if (hit) {
    // Move to the end, so the least recently used image is dropped first.
    cache.delete(key);
    cache.set(key, hit);
    return hit;
  }
  let pending = loading.get(key);
  if (!pending) {
    pending = fetchImage(id, width)
      .then((data) => {
        if (data) remember(key, data);
        return data;
      })
      .finally(() => loading.delete(key));
    loading.set(key, pending);
  }
  return pending;
}

async function fetchImage(id: string, width: number): Promise<Buffer | null> {
  for (let attempt = 1; ; attempt++) {
    try {
      const [row] = await sql()<{ data: string }[]>`select encode(data, 'base64') as data from media_files where media_id = ${id}
        order by (width >= ${width}) desc, case when width >= ${width} then width else -width end limit 1`;
      return row ? Buffer.from(row.data, "base64") : null;
    } catch (error) {
      if (attempt >= ATTEMPTS || !CONNECTION_ERRORS.has((error as { code?: string }).code ?? "")) throw error;
    }
  }
}

/** A JPEG copy of a stored image, for downloads. */
export const toJpeg = (input: Buffer) =>
  sharp(input, { limitInputPixels: MAX_PIXELS }).flatten({ background: "#ffffff" }).jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toBuffer();
