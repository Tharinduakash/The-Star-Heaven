import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultContent } from "@/content/defaults";
import { contentKeys, contentSchemas, type ContentKey, type SiteContent } from "@/content/schema";
import { isDatabaseConfigured, sql } from "./db";

export const CONTENT_TAG = "site-content";

/** Validates one stored section; anything invalid falls back to the default. */
function parseSection<K extends ContentKey>(key: K, raw: unknown): SiteContent[K] {
  const parsed = contentSchemas[key].safeParse(raw);
  if (parsed.success) return parsed.data as SiteContent[K];
  console.error(`[content] stored "${key}" failed validation, using defaults`);
  return defaultContent[key];
}

async function readAll(): Promise<SiteContent> {
  const rows = await sql()<{ key: string; data: unknown }[]>`select key, data from content_sections`;
  const stored = new Map(rows.map((r) => [r.key, r.data]));
  const out = { ...defaultContent } as Record<ContentKey, unknown>;
  for (const key of contentKeys) if (stored.has(key)) out[key] = parseSection(key, stored.get(key));
  return out as SiteContent;
}

/**
 * Everything the public website shows. Cached and prerendered; an admin
 * save calls updateTag(CONTENT_TAG) so the change appears straight away.
 * Contains no personal data, so it is safe to cache and send to browsers.
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  if (!isDatabaseConfigured()) {
    cacheLife("max");
    return defaultContent;
  }
  try {
    const content = await readAll();
    cacheLife("max");
    return content;
  } catch (err) {
    console.error("[content] database unavailable, showing defaults:", (err as Error).message);
    cacheLife("minutes"); // retry soon rather than pinning the defaults
    return defaultContent;
  }
}

/** Fresh, uncached read for the editor. Callers must have checked requireAdmin(). */
export async function getSectionForEdit<K extends ContentKey>(key: K): Promise<{ data: SiteContent[K]; updatedAt: Date | null; isDefault: boolean }> {
  const [row] = await sql()<{ data: unknown; updated_at: Date }[]>`select data, updated_at from content_sections where key = ${key}`;
  if (!row) return { data: defaultContent[key], updatedAt: null, isDefault: true };
  return { data: parseSection(key, row.data), updatedAt: row.updated_at, isDefault: false };
}

export async function saveSection(key: ContentKey, data: unknown, adminId: string) {
  await sql()`insert into content_sections (key, data, updated_at, updated_by)
    values (${key}, ${sql().json(data as never)}, now(), ${adminId})
    on conflict (key) do update set data = excluded.data, updated_at = now(), updated_by = excluded.updated_by`;
}

export async function sectionStatus() {
  const rows = await sql()<{ key: string; updated_at: Date }[]>`select key, updated_at from content_sections`;
  return new Map(rows.map((r) => [r.key, r.updated_at]));
}
