import { redirect } from "next/navigation";
import { LoginForm } from "@/admin/components/LoginForm";
import { SetupNotice, adminReady } from "@/admin/setup";
import { getAdmin } from "@/lib/server/auth";

export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (!adminReady()) return <SetupNotice />;
  if (await getAdmin()) redirect("/admin");
  const { changed } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-16">
      <div className="nebula-cloud pointer-events-none absolute -top-40 -right-40 h-[36rem] w-[36rem] opacity-60" aria-hidden />
      <div className="glass relative w-full max-w-md rounded-[2rem] p-8 sm:p-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/the-star-heaven-emblem.webp" alt="" className="mx-auto h-16 w-auto" />
        <h1 className="mt-5 text-center font-serif text-3xl">Admin sign in</h1>
        <p className="mt-2 text-center text-sm text-haze">For the salon owner only.</p>
        {changed && <p className="mt-6 rounded-xl border border-gold/30 bg-gold/10 p-3 text-sm text-gold-light">Password changed. Please sign in again.</p>}
        <LoginForm />
      </div>
    </main>
  );
}
