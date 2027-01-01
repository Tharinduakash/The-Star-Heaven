import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { plainDashes } from "@/content/schema";
import { reviewLimits, type PublicReview } from "@/lib/reviews";
import { CONTENT_TAG } from "./content";
import { isDatabaseConfigured, sql } from "./db";
import { cleanPhoto, forgetImages, saveImage } from "./media";

/**
 * Client reviews. A review and its photos are private until the owner approves
 * them: photos wait in `review_photos` (readable only through the admin API)
 * and are copied to the public `media` table on approval.
 */
export const reviewStatuses = ["pending", "approved", "hidden"] as const;
export type ReviewStatus = (typeof reviewStatuses)[number];

// Control and invisible direction characters have no place in a review and can disguise text.
const clean = (s: string) =>
  plainDashes(s.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "")).replace(/\n{3,}/g, "\n\n");

/** What the public form may send. Anything else is rejected. */
export const reviewInputSchema = z.object({
  name: z.string().overwrite(clean).trim().min(2, "Please enter your name.").max(reviewLimits.name).refine((v) => !v.includes("\n"), "Please enter your name on one line."),
  serviceId: z.string().trim().max(48),
  rating: z.coerce.number().int().min(1, "Please choose a star rating.").max(5),
  quote: z
    .string()
    .overwrite(clean)
    .trim()
    .min(reviewLimits.minQuote, `Please write at least ${reviewLimits.minQuote} characters.`)
    .max(reviewLimits.maxQuote, `Please keep it under ${reviewLimits.maxQuote} characters.`),
  consent: z.literal("yes", "Please tick the box so we may publish your review."),
});

type NewReview = { name: string; service: string; rating: number; quote: string; before: Buffer[]; after: Buffer[] };

export async function createReview(r: NewReview, ipHash: string) {
  const photos = [...r.before.map((data) => ({ kind: "before", data })), ...r.after.map((data) => ({ kind: "after", data }))];
  // Decode everything first, so a broken photo never leaves half a review behind.
  const ready: { kind: string; data: Buffer }[] = [];
  for (const p of photos) ready.push({ kind: p.kind, data: await cleanPhoto(p.data) });

  await sql().begin(async (tx) => {
    const [row] = await tx<{ id: string }[]>`insert into reviews (name, service, rating, quote, ip_hash)
      values (${r.name}, ${r.service}, ${r.rating}, ${r.quote}, ${ipHash}) returning id`;
    for (const [i, p] of ready.entries()) {
      await tx`insert into review_photos (review_id, kind, position, data)
        values (${row.id}, ${p.kind}, ${i}, decode(${p.data.toString("base64")}, 'base64'))`;
    }
  });
}

/* ───────────── admin side (callers must have checked requireAdmin / getAdmin) ───────────── */

export type AdminReview = {
  id: string;
  status: ReviewStatus;
  name: string;
  service: string;
  rating: number;
  quote: string;
  createdAt: Date;
  photos: { id: string; kind: "before" | "after" }[];
};

export async function listReviews(opts: { status?: ReviewStatus; page?: number; pageSize?: number }) {
  const db = sql();
  const pageSize = Math.min(opts.pageSize ?? 20, 100);
  const page = Math.max(1, opts.page ?? 1);
  const where = opts.status ? db`where status = ${opts.status}` : db``;
  const rows = await db<(Omit<AdminReview, "createdAt" | "photos"> & { created_at: Date; photos: AdminReview["photos"] })[]>`
    select id, status, name, service, rating, quote, created_at,
      coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'kind', p.kind) order by p.position)
        from review_photos p where p.review_id = reviews.id), '[]'::jsonb) as photos
    from reviews ${where} order by created_at desc limit ${pageSize} offset ${(page - 1) * pageSize}`;
  const [{ total }] = await db<{ total: number }[]>`select count(*)::int as total from reviews ${where}`;
  return { reviews: rows.map(({ created_at, ...r }): AdminReview => ({ ...r, createdAt: created_at })), total, pageSize };
}

export async function reviewCounts() {
  const rows = await sql()<{ status: ReviewStatus; n: number }[]>`select status, count(*)::int as n from reviews group by status`;
  const counts: Record<ReviewStatus, number> = { pending: 0, approved: 0, hidden: 0 };
  for (const r of rows) counts[r.status] = r.n;
  return counts;
}

export async function readReviewPhoto(id: string): Promise<Buffer | null> {
  const [row] = await sql()<{ data: string }[]>`select encode(data, 'base64') as data from review_photos where id = ${id}`;
  return row ? Buffer.from(row.data, "base64") : null;
}

/** Publishes a review and its photos. Safe to repeat. */
export async function approveReview(id: string): Promise<boolean> {
  const db = sql();
  const photos = await db<{ id: string; data: string }[]>`select id, encode(data, 'base64') as data from review_photos where review_id = ${id}`;
  const published: { id: string; mediaId: string }[] = [];
  for (const p of photos) {
    const { url } = await saveImage(Buffer.from(p.data, "base64"));
    published.push({ id: p.id, mediaId: url.slice("/media/".length, -".webp".length) });
  }
  return db.begin(async (tx) => {
    const rows = await tx`update reviews set status = 'approved', decided_at = now() where id = ${id} returning id`;
    for (const p of published) await tx`update review_photos set media_id = ${p.mediaId} where id = ${p.id}`;
    return rows.length > 0;
  });
}

/** Takes a review off the site, or removes it for good, together with its public photos. */
export async function unpublishReview(id: string, action: "hide" | "delete"): Promise<boolean> {
  const { found, removed } = await sql().begin(async (tx) => {
    const media = (await tx<{ media_id: string }[]>`select media_id from review_photos where review_id = ${id} and media_id is not null`).map((r) => r.media_id);
    const rows =
      action === "delete"
        ? await tx`delete from reviews where id = ${id} returning id`
        : await tx`update reviews set status = 'hidden', decided_at = now() where id = ${id} returning id`;
    if (action === "hide") await tx`update review_photos set media_id = null where review_id = ${id}`;
    // Identical images share one stored copy, so keep any that something else still shows.
    const gone = media.length
      ? await tx<{ id: string }[]>`delete from media m where m.id = any(${media})
          and not exists (select 1 from review_photos p where p.media_id = m.id)
          and not exists (select 1 from content_sections c where c.data::text like '%' || m.id || '%')
          returning m.id`
      : [];
    return { found: rows.length > 0, removed: gone.map((m) => m.id) };
  });
  forgetImages(removed);
  return found;
}

/* ───────────── public side ───────────── */

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Colombo" });

/** Approved client reviews, newest first. Cached with the site content; approving or hiding refreshes it. */
export async function getApprovedReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!isDatabaseConfigured()) {
    cacheLife("max");
    return [];
  }
  try {
    const rows = await sql()<{ id: string; name: string; service: string; rating: number; quote: string; created_at: Date; photos: { kind: string; media: string }[] }[]>`
      select id, name, service, rating, quote, created_at,
        coalesce((select jsonb_agg(jsonb_build_object('kind', p.kind, 'media', p.media_id) order by p.position)
          from review_photos p where p.review_id = reviews.id and p.media_id is not null), '[]'::jsonb) as photos
      from reviews where status = 'approved' order by created_at desc limit 40`;
    cacheLife("max");
    return rows.map((r) => {
      const of = (kind: string) => r.photos.filter((p) => p.kind === kind).map((p) => `/media/${p.media}.webp`);
      return { id: r.id, name: r.name, service: r.service, rating: r.rating, quote: r.quote, date: monthYear.format(r.created_at), before: of("before")[0] ?? "", after: of("after"), fromClient: true };
    });
  } catch (err) {
    console.error("[reviews] could not load:", (err as Error).message);
    cacheLife("minutes");
    return [];
  }
}
