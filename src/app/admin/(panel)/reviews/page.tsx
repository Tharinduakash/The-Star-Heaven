import Link from "next/link";
import { ReviewCard } from "@/admin/components/ReviewCard";
import { cardClass } from "@/admin/components/styles";
import { requireAdmin } from "@/lib/server/auth";
import { listReviews, reviewCounts, reviewStatuses, type ReviewStatus } from "@/lib/server/reviews";

export const instant = false;

const labels: Record<ReviewStatus, string> = { pending: "Waiting", approved: "Published", hidden: "Hidden" };

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = reviewStatuses.includes(sp.status as ReviewStatus) ? (sp.status as ReviewStatus) : "pending";
  const page = Math.max(1, Math.min(10_000, Number(sp.page) || 1));
  const [{ reviews, total, pageSize }, counts] = await Promise.all([listReviews({ status, page }), reviewCounts()]);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (s: ReviewStatus, p = 1) => `/admin/reviews?status=${s}${p > 1 ? `&page=${p}` : ""}`;

  return (
    <div>
      <p className="eyebrow text-gold">Sent in by clients</p>
      <h1 className="display mt-3 text-5xl">Client reviews</h1>
      <p className="mt-3 max-w-2xl text-sm text-haze">
        Reviews and photos stay private until you approve them. Approved reviews appear on the website straight away. To ask a client for a
        review, send them your website address with <code className="rounded bg-cosmos px-1.5 py-0.5 text-lilac">/#leave-review</code> at the end; it opens the form.
      </p>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Filter by status">
        {reviewStatuses.map((s) => (
          <Link
            key={s}
            href={href(s)}
            aria-current={s === status ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-xs transition ${s === status ? "bg-gold text-void" : "border border-starlight/15 text-lilac hover:border-gold"}`}
          >
            {labels[s]} ({counts[s]})
          </Link>
        ))}
      </nav>

      <div className="mt-6 space-y-4">
        {reviews.length === 0 && <p className={`${cardClass} text-sm text-haze`}>{status === "pending" ? "Nothing waiting. New reviews will show up here." : "No reviews here."}</p>}
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={{ ...r, createdAt: r.createdAt.toISOString() }} />
        ))}
      </div>

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href(status, page - 1)} className="text-gold">← Newer</Link> : <span />}
          <span className="text-haze">Page {page} of {pages}</span>
          {page < pages ? <Link href={href(status, page + 1)} className="text-gold">Older →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
