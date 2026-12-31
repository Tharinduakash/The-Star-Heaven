"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = links.find((l) => isActive(l.href));

  return (
    <nav aria-label="Admin">
      <button
        type="button"
        className="mx-5 mb-3 flex w-[calc(100%-2.5rem)] items-center justify-between rounded-xl border border-starlight/15 px-4 py-2.5 text-sm lg:hidden"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {current?.label ?? "Menu"} <span aria-hidden>{open ? "▲" : "▼"}</span>
      </button>
      <ul className={`${open ? "block" : "hidden"} px-3 pb-4 lg:block`}>
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l.href) ? "page" : undefined}
              className={`block rounded-lg px-3 py-2 text-sm transition ${
                isActive(l.href) ? "bg-gold/15 text-gold-light" : "text-lilac hover:bg-starlight/5 hover:text-starlight"
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
