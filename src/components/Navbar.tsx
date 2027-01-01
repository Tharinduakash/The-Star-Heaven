"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navLabel, navLinks } from "@/config/site";
import { useContent, useSettings } from "./ContentContext";
import { scrollToId, useBooking } from "./BookingContext";
import { Button, cn, luxeEase } from "./ui";

const observedIds = ["home", "about", "services", "hairstyles", "experts", "transformations", "packages", "reviews", "booking", "faq", "contact"];
// Sections without their own nav link highlight the nearest related one.
const navFor: Record<string, string> = { about: "home", transformations: "hairstyles", packages: "experts", faq: "booking", contact: "booking" };

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  const site = useSettings();
  const words = site.brand.name.split(" ");
  return (
    <a href="#home" className={cn("group flex items-center gap-3 leading-none", className)} aria-label={`${site.brand.name} - back to top`}>
      {site.brand.emblem && <Image src={site.brand.emblem} alt="" width={256} height={262} unoptimized preload className="h-11 w-auto shrink-0 drop-shadow-[0_0_12px_rgb(220_183_111/0.45)] transition-transform duration-700 ease-luxe group-hover:scale-110 group-hover:rotate-[8deg]" />}
      <span className="flex flex-col">
        <span className={cn("font-serif text-[1.6rem] tracking-tight transition-colors", "text-starlight")}>
          {words.slice(0, -1).join(" ")} <em className="text-gold-shimmer">{words.slice(-1)}</em>
        </span>
        <span className={cn("eyebrow mt-1 text-[0.52rem] whitespace-nowrap", light ? "text-starlight/60" : "text-haze")}>{site.brand.tagline}</span>
      </span>
    </a>
  );
}

export function Navbar() {
  const { openBooking } = useBooking();
  const team = useContent().stylists.length;
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          const id = visible[0].target.id;
          setActive(navFor[id] ?? id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    observedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // let the menu close before scrolling so the body is scrollable again
    requestAnimationFrame(() => scrollToId(id));
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxe",
          scrolled ? "border-b border-starlight/[0.07] bg-space/70 py-3 shadow-[0_10px_40px_-20px_rgb(127_98_255/0.5)] backdrop-blur-xl" : "bg-gradient-to-b from-void/85 via-void/45 to-transparent py-5 lg:py-7",
        )}
      >
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12" aria-label="Main">
          <Logo />

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  onClick={go(l.id)}
                  aria-current={active === l.id ? "true" : undefined}
                  className={cn(
                    "relative px-3.5 py-2 text-[0.7rem] font-medium tracking-[0.18em] uppercase transition-colors duration-300",
                    active === l.id ? "text-starlight" : "text-lilac hover:text-starlight",
                  )}
                >
                  {navLabel(l, team)}
                  {active === l.id && (
                    <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-gold" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Button size="sm" className="whitespace-nowrap max-md:hidden" onClick={() => openBooking()}>
              Book Appointment
            </Button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/15 text-starlight transition hover:bg-gold hover:text-void lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-void text-starlight lg:hidden"
            initial={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 44px) 44px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 44px) 44px)" }}
            transition={{ duration: 0.7, ease: luxeEase }}
          >
            <div className="nebula-cloud pointer-events-none absolute -right-24 top-1/3 h-[28rem] w-[28rem] animate-drift" aria-hidden />
            <div className="relative flex items-center justify-between px-5 py-5 sm:px-8">
              <Logo light />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20"
                aria-label="Close menu"
                autoFocus
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            <ul className="relative flex flex-1 flex-col justify-center gap-1 px-6 sm:px-10">
              {navLinks.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.6, ease: luxeEase }}
                >
                  <a href={`#${l.id}`} onClick={go(l.id)} className="group flex items-baseline gap-4 py-2">
                    <span className="eyebrow text-gold-light/70">0{i + 1}</span>
                    <span className={cn("display text-5xl transition-colors sm:text-6xl", active === l.id ? "text-gold-light italic" : "group-hover:text-gold-light")}>
                      {navLabel(l, team)}
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.div
              className="relative px-6 pb-10 sm:px-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Button variant="light" size="lg" className="w-full" onClick={() => { setOpen(false); requestAnimationFrame(() => openBooking()); }}>
                Book Your Appointment
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
