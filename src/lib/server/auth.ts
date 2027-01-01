import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { decrypt, getDummyHash, hashPassword, keyedHash, passwordProblem, randomToken, sha256, verifyPassword } from "./crypto";
import { sql } from "./db";
import { audit, clientIp, hashIp, rateLimit } from "./security";
import { normaliseRecoveryCode, verifyTotp } from "./totp";

/**
 * Admin authentication - one owner account, password + authenticator code.
 *
 * - Sessions are random 256-bit tokens; only their SHA-256 is stored, so a
 *   database leak cannot be replayed as a login.
 * - Cookie: HttpOnly, Secure, SameSite=Strict, __Host- prefixed in production.
 * - Sessions expire after 60 idle minutes or 12 hours, and are revoked when
 *   the password changes.
 * - Failed logins lock the account with growing delays, and each IP is
 *   rate-limited, across every server instance.
 */

const PROD = process.env.NODE_ENV === "production";
export const SESSION_COOKIE = PROD ? "__Host-tsh_admin" : "tsh_admin";
const IDLE_MINUTES = 60;
const MAX_HOURS = 12;
const MAX_FAILED = 5;

export type Admin = { id: string; email: string };

type AdminRow = {
  id: string;
  email: string;
  password_hash: string;
  totp_secret_enc: string;
  totp_last_step: string | null;
  recovery_codes: string[];
  failed_attempts: number;
  locked_until: Date | null;
};

export type LoginResult = { ok: true } | { ok: false; error: string };

const GENERIC = "Those details didn't match. Check your email, password and authenticator code.";
const LOCKED = "Too many attempts. Please wait a while and try again.";

/** Verifies the second factor: a 6-digit authenticator code or a one-time recovery code. */
function checkSecondFactor(row: AdminRow, code: string): { ok: boolean; step?: number; recoveryIndex?: number } {
  const clean = code.replace(/\s/g, "");
  if (/^\d{6}$/.test(clean)) {
    const secret = decrypt(row.totp_secret_enc, "totp");
    const step = verifyTotp(clean, secret, row.totp_last_step === null ? null : Number(row.totp_last_step));
    return step === null ? { ok: false } : { ok: true, step };
  }
  const norm = normaliseRecoveryCode(clean);
  if (norm.length !== 8) return { ok: false };
  const h = keyedHash("recovery", norm);
  const idx = row.recovery_codes.indexOf(h);
  return idx >= 0 ? { ok: true, recoveryIndex: idx } : { ok: false };
}

export async function login(emailRaw: string, password: string, code: string): Promise<LoginResult> {
  const db = sql();
  const ip = await clientIp();
  const ipHash = hashIp(ip);
  const email = emailRaw.trim().toLowerCase().slice(0, 200);

  // 10 attempts per IP per 15 minutes, and 50 per day.
  if (!(await rateLimit(`login:ip15:${ipHash}`, 10, 15 * 60)) || !(await rateLimit(`login:ipday:${ipHash}`, 50, 86400))) {
    await audit(null, "login.rate_limited", {}, ipHash);
    return { ok: false, error: LOCKED };
  }

  const [row] = await db<AdminRow[]>`select * from admins where email = ${email} limit 1`;
  if (!row) {
    await verifyPassword(password, await getDummyHash()); // equalise timing
    await audit(null, "login.failed", { reason: "unknown_email" }, ipHash);
    return { ok: false, error: GENERIC };
  }

  if (row.locked_until && row.locked_until > new Date()) {
    await audit(row.id, "login.locked", {}, ipHash);
    return { ok: false, error: LOCKED };
  }

  const passwordOk = await verifyPassword(password.slice(0, 200), row.password_hash);
  const second = passwordOk ? checkSecondFactor(row, code) : { ok: false };

  if (!passwordOk || !second.ok) {
    const attempts = row.failed_attempts + 1;
    // 5 failures → 15 min lock, doubling each further failure, capped at 24 h
    const lockMinutes = attempts >= MAX_FAILED ? Math.min(15 * 2 ** (attempts - MAX_FAILED), 24 * 60) : 0;
    await db`update admins set failed_attempts = ${attempts},
      locked_until = ${lockMinutes ? db`now() + make_interval(mins => ${lockMinutes})` : null}
      where id = ${row.id}`;
    await audit(row.id, "login.failed", { reason: passwordOk ? "bad_code" : "bad_password", attempts }, ipHash);
    return { ok: false, error: lockMinutes ? LOCKED : GENERIC };
  }

  const remainingCodes =
    second.recoveryIndex === undefined ? row.recovery_codes : row.recovery_codes.filter((_, i) => i !== second.recoveryIndex);
  await db`update admins set failed_attempts = 0, locked_until = null, last_login_at = now(),
    totp_last_step = ${second.step ?? row.totp_last_step},
    recovery_codes = ${db.json(remainingCodes)}
    where id = ${row.id}`;

  const token = randomToken(32);
  const ua = await userAgent();
  await db`delete from admin_sessions where expires_at < now() or last_seen_at < now() - make_interval(mins => ${IDLE_MINUTES})`;
  await db`insert into admin_sessions (token_hash, admin_id, expires_at, ip_hash, user_agent)
    values (${sha256(token)}, ${row.id}, now() + make_interval(hours => ${MAX_HOURS}), ${ipHash}, ${ua})`;

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: PROD,
    sameSite: "strict",
    path: "/",
    maxAge: MAX_HOURS * 3600,
    priority: "high",
  });
  await audit(row.id, second.recoveryIndex !== undefined ? "login.success_recovery_code" : "login.success", { codesLeft: remainingCodes.length }, ipHash);
  return { ok: true };
}

const userAgent = async () => ((await headers()).get("user-agent") ?? "").slice(0, 200);

/** The signed-in admin for this request, or null. Cached per request. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const db = sql();
  const [s] = await db<{ admin_id: string; email: string; last_seen_at: Date }[]>`
    select s.admin_id, a.email, s.last_seen_at
    from admin_sessions s join admins a on a.id = s.admin_id
    where s.token_hash = ${sha256(token)}
      and s.expires_at > now()
      and s.last_seen_at > now() - make_interval(mins => ${IDLE_MINUTES})
      and s.created_at >= a.password_changed_at
    limit 1`;
  if (!s) return null;
  if (Date.now() - s.last_seen_at.getTime() > 60_000) {
    await db`update admin_sessions set last_seen_at = now() where token_hash = ${sha256(token)}`;
  }
  return { id: s.admin_id, email: s.email };
});

/** Use at the top of every admin page and Server Action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const admin = await getAdmin();
    await sql()`delete from admin_sessions where token_hash = ${sha256(token)}`;
    if (admin) await audit(admin.id, "logout", {}, hashIp(await clientIp()));
  }
  jar.delete(SESSION_COOKIE);
}

/** Signs out every other device. */
export async function revokeOtherSessions(admin: Admin) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await sql()`delete from admin_sessions where admin_id = ${admin.id} and token_hash <> ${sha256(token)}`;
  await audit(admin.id, "sessions.revoked_others", {}, hashIp(await clientIp()));
}

export async function listSessions(admin: Admin) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const rows = await sql()<{ token_hash: string; created_at: Date; last_seen_at: Date; user_agent: string | null }[]>`
    select token_hash, created_at, last_seen_at, user_agent from admin_sessions
    where admin_id = ${admin.id} and expires_at > now() order by last_seen_at desc`;
  return rows.map((r) => ({ current: r.token_hash === sha256(token), createdAt: r.created_at, lastSeenAt: r.last_seen_at, userAgent: r.user_agent ?? "" }));
}

export async function changePassword(admin: Admin, current: string, next: string, code: string): Promise<LoginResult> {
  const db = sql();
  const ipHash = hashIp(await clientIp());
  if (!(await rateLimit(`pwchange:${admin.id}`, 5, 15 * 60))) return { ok: false, error: LOCKED };
  const [row] = await db<AdminRow[]>`select * from admins where id = ${admin.id}`;
  if (!row || !(await verifyPassword(current.slice(0, 200), row.password_hash)) || !checkSecondFactor(row, code).ok) {
    await audit(admin.id, "password.change_failed", {}, ipHash);
    return { ok: false, error: "Current password or authenticator code is wrong." };
  }
  const problem = passwordProblem(next, row.email);
  if (problem) return { ok: false, error: problem };
  if (await verifyPassword(next, row.password_hash)) return { ok: false, error: "Choose a password you haven't used here." };

  const hash = await hashPassword(next);
  // password_changed_at invalidates every existing session, including this one…
  await db`update admins set password_hash = ${hash}, password_changed_at = now() where id = ${admin.id}`;
  await db`delete from admin_sessions where admin_id = ${admin.id}`;
  (await cookies()).delete(SESSION_COOKIE);
  await audit(admin.id, "password.changed", {}, ipHash);
  return { ok: true }; // …so the caller sends the owner back to the login page
}
