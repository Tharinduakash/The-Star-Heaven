"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GalleryItem } from "@/content/schema";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Button, HeadingText, Placeholder, Reveal, SectionHeading, cn, luxeEase } from "../ui";

const sizeClass: Record<GalleryItem["size"], string> = {
  tall: "row-span-2",
  square: "row-span-1",
  wide: "row-span-1 sm:col-span-2",
};

export function Gallery() {
  const { gallery, sections } = useContent();
  const h = sections.gallery;
  const [filter, setFilter] = useState<string>("all");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const items = useMemo(() => (filter === "all" ? gallery.items : gallery.items.filter((g) => g.category === filter)), [filter, gallery.items]);
  const filters = useMemo(() => [{ id: "all", label: "All Styles" }, ...gallery.categories.filter((c) => gallery.items.some((g) => g.category === c.id))], [gallery]);
  const categoryLabel = useMemo(() => Object.fromEntries(gallery.categories.map((c) => [c.id, c.label])) as Record<string, string>, [gallery.categories]);

  return (
    <section id="hairstyles" className="relative py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            className="lg:col-span-7"
            eyebrow={h.eyebrow}
            title={<HeadingText h={h} />}
            intro={h.intro}
          />
          <Reveal delay={0.2} className="min-w-0 lg:col-span-5 lg:justify-self-end">
            <div role="tablist" aria-label="Filter hairstyles" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0 lg:justify-end">
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f.id)}
                    className={cn(
                      "relative h-11 shrink-0 rounded-full px-5 text-[0.68rem] font-medium tracking-[0.16em] uppercase transition-colors duration-300",
                      active ? "text-void" : "border border-starlight/15 text-lilac hover:border-starlight/40 hover:text-starlight",
                    )}
                  >
                    {active && <motion.span layoutId="gallery-pill" className="absolute inset-0 rounded-full bg-gold" transition={{ duration: 0.5, ease: luxeEase }} />}
                    <span className="relative">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>

        <motion.ul
          layout
          className="mt-14 grid auto-rows-[11rem] grid-flow-dense grid-cols-2 gap-3 min-[430px]:auto-rows-[13rem] sm:mt-16 sm:auto-rows-[15rem] sm:gap-4 md:grid-cols-3 lg:auto-rows-[17rem] lg:grid-cols-4 lg:gap-5"
        >
          <AnimatePresence mode="popLayout">
            {items.map((item, i) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.6, ease: luxeEase }}
                className={cn("relative", sizeClass[item.size], item.size === "wide" && "col-span-2")}
              >
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  className="spotlight group relative block h-full w-full overflow-hidden rounded-[1.25rem] bg-cosmos text-left ring-1 ring-starlight/10 transition-shadow duration-500 hover:shadow-[0_20px_60px_-20px_rgb(127_98_255/0.7)] hover:ring-gold/40 sm:rounded-[1.75rem]"
                  aria-label={`View ${item.title} — ${categoryLabel[item.category]}`}
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes={item.size === "wide" ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 50vw, 25vw"}
                    className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-void/80 via-void/5 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute top-3 right-3 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-gold text-void opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-3.5 transition-transform duration-500 ease-luxe sm:p-5 sm:group-hover:-translate-y-1">
                    <span className="eyebrow block text-[0.55rem] text-gold-light">{categoryLabel[item.category]}</span>
                    <span className="mt-1 block font-serif text-lg leading-tight text-starlight sm:text-2xl">{item.title}</span>
                    <span className="mt-1 hidden max-h-0 overflow-hidden text-xs text-starlight/80 opacity-0 transition-all duration-500 sm:block sm:group-hover:max-h-10 sm:group-hover:opacity-100">{item.caption}</span>
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <Reveal className="mt-10 flex justify-center">
          <Placeholder>Stock imagery — replace with the salon&apos;s own work</Placeholder>
        </Reveal>
      </div>

      <Lightbox items={items} index={lightbox} onChange={setLightbox} categoryLabel={categoryLabel} />
    </section>
  );
}

function Lightbox({ items, index, onChange, categoryLabel }: { items: GalleryItem[]; index: number | null; onChange: (i: number | null) => void; categoryLabel: Record<string, string> }) {
  const { openBooking } = useBooking();
  const [dir, setDir] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;

  const step = useCallback(
    (d: number) => {
      if (index === null) return;
      setDir(d);
      onChange((index + d + items.length) % items.length);
    },
    [index, items.length, onChange],
  );

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      lastFocus.current?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step, onChange]);

  const item = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${item.title} — image ${index! + 1} of ${items.length}`}
          className="fixed inset-0 z-[70] flex flex-col bg-void/95 text-starlight backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <p className="eyebrow text-starlight/60">
              {String(index! + 1).padStart(2, "0")} <span className="text-starlight/30">/ {String(items.length).padStart(2, "0")}</span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onChange(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20 transition hover:bg-gold hover:text-void"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onChange(null)}>
            <AnimatePresence mode="popLayout" custom={dir} initial={false}>
              <motion.div
                key={item.id}
                custom={dir}
                className="relative h-full max-h-[78vh] w-full max-w-4xl"
                initial={{ opacity: 0, x: dir * 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.55, ease: luxeEase }}
              >
                <Image src={item.image} alt={item.alt} fill sizes="(max-width: 1024px) 100vw, 900px" className="object-contain" />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-2 flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 bg-void/40 backdrop-blur transition hover:bg-gold hover:text-void sm:left-6"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-2 flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 bg-void/40 backdrop-blur transition hover:bg-gold hover:text-void sm:right-6"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-4 px-5 py-6 text-center sm:flex-row sm:justify-between sm:px-8 sm:text-left">
            <div>
              <p className="eyebrow text-gold-light">{categoryLabel[item.category]}</p>
              <p className="mt-1 font-serif text-3xl">{item.title}</p>
              <p className="text-sm text-starlight/60">{item.caption}</p>
            </div>
            <Button
              variant="light"
              size="sm"
              onClick={() => {
                onChange(null);
                openBooking({ note: `I'd love a look like "${item.title}" from your gallery.` });
              }}
            >
              Book this look
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
