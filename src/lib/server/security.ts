import "server-only";
import { headers } from "next/headers";
import { keyedHash } from "./crypto";
import { sql } from "./db";

/** The visitor's IP as reported by the platform (Vercel sets x-forwarded-for / x-real-ip). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** IPs are only ever stored as a keyed hash. */
export const hashIp = (ip: string) => keyedHash("ip", ip);

/**
 * Fixed-window rate limit stored in Postgres, so it holds across all
 * serverless instances. Returns true while the caller is within the limit.
 */
export async function rateLimit(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const db = sql();
  const [row] = await db<{ count: number }[]>`
    insert into rate_limits (key, count, reset_at)
    values (${bucket}, 1, now() + make_interval(secs => ${windowSeconds}))
    on conflict (key) do update set
      count = case when rate_limits.reset_at <= now() then 1 else rate_limits.count + 1 end,
      reset_at = case when rate_limits.reset_at <= now() then excluded.reset_at else rate_limits.reset_at end
    returning count`;
  // opportunistic clean-up of old buckets
  if (Math.random() < 0.02) await db`delete from rate_limits where reset_at < now() - interval '1 day'`;
  return row.count <= limit;
}

export async function audit(adminId: string | null, action: string, detail: Record<string, unknown> = {}, ipHash?: string) {
  await sql()`insert into audit_log (admin_id, action, detail, ip_hash)
    values (${adminId}, ${action}, ${sql().json(detail as never)}, ${ipHash ?? null})`;
}

/**
 * Same-origin check for Route Handlers that change data (Server Actions have
 * this built in). Blocks cross-site requests even if a cookie were sent.
 */
export async function isSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
