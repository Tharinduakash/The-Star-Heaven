import Link from "next/link";
import { SetupNotice, adminReady } from "@/admin/setup";
import { AdminNav } from "@/admin/components/AdminNav";
import { editorSections } from "@/admin/editor-config";
import { requireAdmin } from "@/lib/server/auth";
import { logoutAction } from "../actions";

export const instant = false;

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  if (!adminReady()) return <SetupNotice />;
  const admin = await requireAdmin();

  const links = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/bookings", label: "Bookings" },
    { href: "/admin/reviews", label: "Client reviews" },
    ...editorSections.map((s) => ({ href: `/admin/content/${s.key}`, label: s.label })),
    { href: "/admin/security", label: "Security" },
  ];

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="border-b border-starlight/10 bg-void/80 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:py-6">
          <Link href="/admin" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/the-star-heaven-emblem.webp" alt="" className="h-9 w-auto" />
            <span className="font-serif text-xl leading-none">
              Star Heaven <span className="block text-[0.6rem] tracking-[0.3em] text-gold uppercase">Admin</span>
            </span>
          </Link>
        </div>
        <AdminNav links={links} />
        <div className="hidden space-y-2 border-t border-starlight/10 px-5 py-5 text-xs text-haze lg:block">
          <p className="truncate" title={admin.email}>Signed in as {admin.email}</p>
          <div className="flex gap-2">
            <a href="/" target="_blank" rel="noopener" className="rounded-full border border-starlight/15 px-3 py-1.5 hover:border-gold hover:text-gold">
              View site
            </a>
            <form action={logoutAction}>
              <button type="submit" className="rounded-full border border-starlight/15 px-3 py-1.5 hover:border-orchid hover:text-orchid">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex items-center justify-end gap-2 border-b border-starlight/10 px-5 py-3 text-xs lg:hidden">
          <a href="/" target="_blank" rel="noopener" className="rounded-full border border-starlight/15 px-3 py-1.5">View site</a>
          <form action={logoutAction}>
            <button type="submit" className="rounded-full border border-starlight/15 px-3 py-1.5">Sign out</button>
          </form>
        </div>
        <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
