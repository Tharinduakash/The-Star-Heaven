import Link from "next/link";
import { BookingCard } from "@/admin/components/BookingCard";
import { PurgeForm } from "@/admin/components/PurgeForm";
import { cardClass } from "@/admin/components/styles";
import { ANY_STYLIST } from "@/lib/booking";
import { requireAdmin } from "@/lib/server/auth";
import { bookingStatuses, listBookings, type BookingStatus } from "@/lib/server/bookings";
import { getSiteContent } from "@/lib/server/content";

export const instant = false;

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = bookingStatuses.includes(sp.status as BookingStatus) ? (sp.status as BookingStatus) : undefined;
  const page = Math.max(1, Math.min(10_000, Number(sp.page) || 1));
  const [{ bookings, total, pageSize }, content] = await Promise.all([listBookings({ status, page }), getSiteContent()]);
  const serviceName = (id: string) => content.services.find((s) => s.id === id)?.name ?? `Removed service (${id})`;
  const stylistName = (id: string) => (id === ANY_STYLIST ? "Any available stylist" : (content.stylists.find((s) => s.id === id)?.role ?? `Removed (${id})`));
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: { status?: string; page?: number }) => {
    const q = new URLSearchParams();
    if (p.status) q.set("status", p.status);
    if (p.page && p.page > 1) q.set("page", String(p.page));
    const s = q.toString();
    return `/admin/bookings${s ? `?${s}` : ""}`;
  };

  return (
    <div>
      <p className="eyebrow text-gold">Client data · private</p>
      <h1 className="display mt-3 text-5xl">Bookings</h1>
      <p className="mt-3 max-w-2xl text-sm text-haze">
        Client names, phone numbers, emails and notes are stored encrypted and are only shown here, to you. Don&apos;t copy them into other
        tools you don&apos;t control.
      </p>
      {sp.deleted && <p className="mt-4 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm text-gold-light">Booking permanently deleted.</p>}

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
        {[undefined, ...bookingStatuses].map((s) => (
          <Link
            key={s ?? "all"}
            href={href({ status: s })}
            className={`rounded-full px-4 py-2 text-xs capitalize transition ${s === status ? "bg-gold text-void" : "border border-starlight/15 text-lilac hover:border-gold"}`}
          >
            {s ?? "All"}
          </Link>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {bookings.length === 0 && <p className={`${cardClass} text-sm text-haze`}>No bookings here yet.</p>}
        {bookings.map((b) => (
          <BookingCard
            key={b.id}
            booking={{ ...b, createdAt: b.createdAt.toISOString(), updatedAt: b.updatedAt.toISOString() }}
            serviceName={serviceName(b.serviceId)}
            stylistName={stylistName(b.stylistId)}
          />
        ))}
      </div>

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href({ status, page: page - 1 })} className="text-gold">← Newer</Link> : <span />}
          <span className="text-haze">Page {page} of {pages}</span>
          {page < pages ? <Link href={href({ status, page: page + 1 })} className="text-gold">Older →</Link> : <span />}
        </nav>
      )}

      <section className={`${cardClass} mt-12`}>
        <h2 className="font-serif text-2xl">Delete old client data</h2>
        <p className="mt-2 text-sm text-haze">
          Keep only what you need. This permanently deletes completed and cancelled bookings older than the number of days you choose.
        </p>
        <PurgeForm />
      </section>
    </div>
  );
}
