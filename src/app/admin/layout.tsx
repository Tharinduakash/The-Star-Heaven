import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin · The Star Heaven",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-screen bg-space text-starlight">{children}</div>;
}
