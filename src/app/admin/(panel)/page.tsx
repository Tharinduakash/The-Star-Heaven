import Link from "next/link";
import { editorSections } from "@/admin/editor-config";
import { cardClass } from "@/admin/components/styles";
import { requireAdmin } from "@/lib/server/auth";
import { bookingCounts, listBookings } from "@/lib/server/bookings";
import { sectionStatus } from "@/lib/server/content";
import { reviewCounts } from "@/lib/server/reviews";
import { formatTime } from "@/lib/booking";

export const instant = false;

export default async function Dashboard() {
  await requireAdmin();
  const [counts, recent, status, reviews] = await Promise.all([bookingCounts(), listBookings({ status: "new", pageSize: 5 }), sectionStatus(), reviewCounts()]);

  return (
    <div>
      <p className="eyebrow text-gold">Dashboard</p>
      <h1 className="display mt-3 text-5xl">Welcome back.</h1>

      <div className="mt-10 grid gap-4 sm:grid-cols-4">
        {(["new", "confirmed", "completed", "cancelled"] as const).map((s) => (
          <Link key={s} href={`/admin/bookings?status=${s}`} className={`${cardClass} transition hover:border-gold/40`}>
            <p className="font-serif text-4xl">{counts[s]}</p>
            <p className="eyebrow mt-2 text-[0.6rem] text-haze">{s} bookings</p>
          </Link>
        ))}
      </div>

      <Link
        href="/admin/reviews"
        className={`${cardClass} mt-4 flex flex-wrap items-center justify-between gap-3 transition hover:border-gold/40 ${reviews.pending ? "border-gold/50" : ""}`}
      >
        <span className="font-serif text-2xl">
          {reviews.pending === 0 ? "No reviews waiting" : `${reviews.pending} review${reviews.pending === 1 ? "" : "s"} waiting for your approval`}
        </span>
        <span className="text-xs text-gold">{reviews.approved} published →</span>
      </Link>

      <section className={`${cardClass} mt-8`}>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl">New requests</h2>
          <Link href="/admin/bookings" className="text-xs text-gold hover:underline">All bookings →</Link>
        </div>
        {recent.bookings.length === 0 ? (
          <p className="mt-4 text-sm text-haze">No new booking requests.</p>
        ) : (
          <ul className="mt-4 divide-y divide-starlight/10">
            {recent.bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span>
                  <span className="font-medium">{b.name}</span> <span className="text-haze">· {b.reference}</span>
                </span>
                <span className="text-lilac">
                  {b.date} · {formatTime(b.time)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-2xl">Website sections</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {editorSections.map((s) => {
            const updated = status.get(s.key);
            return (
              <Link key={s.key} href={`/admin/content/${s.key}`} className={`${cardClass} block transition hover:border-gold/40`}>
                <p className="font-serif text-xl">{s.label}</p>
                <p className="mt-1 text-xs text-haze">{s.description}</p>
                <p className="mt-3 text-[0.68rem] text-lilac">
                  {updated ? `Last saved ${updated.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Colombo" })}` : "Using starter content"}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
