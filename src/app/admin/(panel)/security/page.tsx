import { PasswordForm, RevokeForm } from "@/admin/components/SecurityForms";
import { cardClass } from "@/admin/components/styles";
import { listSessions, requireAdmin } from "@/lib/server/auth";
import { sql } from "@/lib/server/db";

export const instant = false;

const fmt = (d: Date) => d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" });

const actionLabel: Record<string, string> = {
  "login.success": "Signed in",
  "login.success_recovery_code": "Signed in with a recovery code",
  "login.failed": "Failed sign-in attempt",
  "login.locked": "Sign-in blocked (account locked)",
  "login.rate_limited": "Sign-in blocked (too many attempts)",
  logout: "Signed out",
  "password.changed": "Password changed",
  "password.change_failed": "Failed password change",
  "sessions.revoked_others": "Signed out other devices",
  "content.saved": "Saved website content",
  "media.uploaded": "Uploaded an image",
  "booking.updated": "Updated a booking",
  "booking.deleted": "Deleted a booking",
  "booking.purged": "Deleted old bookings",
};

function device(ua: string) {
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export default async function SecurityPage() {
  const admin = await requireAdmin();
  const [sessions, [codes], log] = await Promise.all([
    listSessions(admin),
    sql()<{ n: number }[]>`select jsonb_array_length(recovery_codes)::int as n from admins where id = ${admin.id}`,
    sql()<{ at: Date; action: string; detail: Record<string, unknown> }[]>`select at, action, detail from audit_log order by at desc limit 60`,
  ]);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-gold">Account</p>
        <h1 className="display mt-3 text-5xl">Security</h1>
        <p className="mt-3 text-sm text-haze">Signed in as {admin.email}. Two-factor sign-in is always on.</p>
      </div>

      <section className={cardClass}>
        <h2 className="font-serif text-2xl">Change password</h2>
        <p className="mt-1 text-sm text-haze">At least 12 characters. Changing it signs out every device, including this one.</p>
        <PasswordForm />
      </section>

      <section className={cardClass}>
        <h2 className="font-serif text-2xl">Recovery codes</h2>
        <p className="mt-1 text-sm text-haze">
          You have <strong className="text-starlight">{codes?.n ?? 0}</strong> unused recovery codes. Each works once, if you lose your phone.
          To get a new set or a new authenticator, run <code className="rounded bg-void px-1.5 py-0.5">npm run admin:reset-2fa</code> from the project.
        </p>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl">Signed-in devices</h2>
          <RevokeForm disabled={sessions.length < 2} />
        </div>
        <ul className="mt-4 divide-y divide-starlight/10 text-sm">
          {sessions.map((s, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-3">
              <span>
                {device(s.userAgent)} {s.current && <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[0.65rem] text-gold-light">This device</span>}
              </span>
              <span className="text-xs text-haze">Active {fmt(s.lastSeenAt)} · signed in {fmt(s.createdAt)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={cardClass}>
        <h2 className="font-serif text-2xl">Recent activity</h2>
        <p className="mt-1 text-sm text-haze">If you see a sign-in you don&apos;t recognise, change your password straight away.</p>
        <ul className="mt-4 divide-y divide-starlight/10 text-sm">
          {log.map((e, i) => (
            <li key={i} className="flex flex-wrap justify-between gap-2 py-2.5">
              <span className={e.action.includes("failed") || e.action.includes("locked") || e.action.includes("limited") ? "text-orchid" : ""}>
                {actionLabel[e.action] ?? e.action}
                {typeof e.detail.section === "string" && <span className="text-haze"> · {e.detail.section}</span>}
                {typeof e.detail.reference === "string" && <span className="text-haze"> · {e.detail.reference}</span>}
              </span>
              <span className="text-xs text-haze">{fmt(e.at)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
