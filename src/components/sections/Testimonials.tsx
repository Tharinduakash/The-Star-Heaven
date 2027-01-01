"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, PenLine } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PublicReview } from "@/lib/reviews";
import { useContent } from "../ContentContext";
import { ReviewForm } from "../ReviewForm";
import { Button, HeadingText, Placeholder, Reveal, Stars, cn, luxeEase } from "../ui";

const SAMPLE = /^Sample review\s*[-\u2013\u2014]\s*/;
/** Opens the review form straight away, for links the salon sends to clients. */
const FORM_HASH = "#leave-review";

export function Testimonials({ clientReviews }: { clientReviews: PublicReview[] }) {
  const { testimonials, sections } = useContent();
  const h = sections.reviews;

  // Real reviews first. Sample text disappears as soon as there is a real one.
  const { reviews, samples } = useMemo(() => {
    const typed = testimonials.map((t) => ({ ...t, sample: SAMPLE.test(t.quote), quote: t.quote.replace(SAMPLE, ""), date: "", before: "", after: [] as string[], fromClient: false }));
    const real = [...clientReviews.map((r) => ({ ...r, sample: false })), ...typed.filter((t) => !t.sample)];
    return real.length ? { reviews: real, samples: false } : { reviews: typed, samples: true };
  }, [testimonials, clientReviews]);

  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [writing, setWriting] = useState(false);
  const count = reviews.length;
  const t = reviews[Math.min(index, count - 1)];

  const go = useCallback((d: number) => {
    setDir(d);
    setIndex((i) => (i + d + count) % count);
  }, [count]);

  useEffect(() => {
    if (paused || writing || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => go(1), 8000);
    return () => clearInterval(id);
  }, [paused, writing, go, count]);

  useEffect(() => {
    const check = () => {
      if (window.location.hash !== FORM_HASH) return;
      document.getElementById("reviews")?.scrollIntoView();
      setWriting(true);
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  const closeForm = () => {
    setWriting(false);
    if (window.location.hash === FORM_HASH) history.replaceState(null, "", "#reviews");
  };

  const photos = t ? [...(t.before ? [{ src: t.before, label: "Before" }] : []), ...t.after.map((src, i) => ({ src, label: t.before && i === 0 ? "After" : "" }))].slice(0, 3) : [];
  const average = samples ? 0 : reviews.reduce((n, r) => n + r.rating, 0) / count;

  return (
    <section id="reviews" className="relative overflow-hidden bg-gradient-to-b from-transparent via-void/70 to-transparent py-14 sm:py-32 lg:py-36">
      <div
        className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="flex flex-col gap-6 border-b border-starlight/10 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <Reveal move="left">
            {h.title || h.accent ? (
              <>
                <p className="text-base text-gold">{h.eyebrow}</p>
                <h2 className="display mt-3 text-[2.7rem] sm:text-6xl"><HeadingText h={h} /></h2>
              </>
            ) : (
              <h2 className="display text-[2.7rem] sm:text-6xl">{h.eyebrow}</h2>
            )}
            {count >= 3 && !samples && (
              <p className="mt-4 flex items-center gap-3 text-sm text-lilac">
                <Stars rating={Math.round(average)} /> {average.toFixed(1)} from {count} reviews
              </p>
            )}
            {samples && count > 0 && <Placeholder className="mt-4">Sample reviews until clients send their own</Placeholder>}
          </Reveal>
          <Reveal move="right" delay={0.1}>
            <Button variant="outline" onClick={() => setWriting(true)}>
              <PenLine className="h-4 w-4" strokeWidth={1.5} /> Write a review
            </Button>
          </Reveal>
        </div>

        {t && (
          <Reveal move="zoom" className="mt-12 grid min-h-[24rem] items-center sm:mt-16" aria-live={paused ? "polite" : "off"} aria-roledescription="carousel" aria-label="Client reviews">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={t.id}
                className={cn("grid items-center gap-10 lg:gap-16", photos.length ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : "mx-auto max-w-4xl text-center")}
                initial={{ opacity: 0, x: dir * 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -32 }}
                transition={{ duration: 0.55, ease: luxeEase }}
              >
                {photos.length > 0 && (
                  <div className={cn("grid gap-2", photos.length === 2 && "grid-cols-2", photos.length === 3 && "grid-cols-3", photos.length === 1 && "max-w-sm")}>
                    {photos.map((p) => (
                      <div key={p.src} className="relative aspect-[3/4] overflow-hidden rounded-lg bg-cosmos">
                        <Image src={p.src} alt={`${p.label || "Final look"}, photo from ${t.name}`} fill sizes="(max-width: 1024px) 50vw, 22vw" className="object-cover" />
                        {p.label && <span className="absolute bottom-3 left-3 rounded bg-void/75 px-2.5 py-1 text-xs text-starlight">{p.label}</span>}
                      </div>
                    ))}
                  </div>
                )}
                <div className={cn(!photos.length && "flex flex-col items-center")}>
                  <Stars rating={t.rating} />
                  <blockquote className={cn("mt-7 font-serif leading-[1.3] break-words whitespace-pre-line text-starlight", t.quote.length > 260 ? "text-xl sm:text-2xl" : "text-[1.7rem] sm:text-4xl")}>
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-8">
                    <span className="block text-lg text-gold-light">{t.name}</span>
                    <span className="mt-1 block text-sm text-haze">{[t.service, t.date].filter(Boolean).join(" · ")}</span>
                  </figcaption>
                </div>
              </motion.figure>
            </AnimatePresence>
          </Reveal>
        )}

        {count > 1 && (
          <Reveal className="mt-12 flex items-center justify-center gap-6">
            <button type="button" onClick={() => go(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 transition hover:border-gold hover:text-gold" aria-label="Previous review">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <p className="min-w-16 text-center text-sm text-haze tabular-nums">{Math.min(index, count - 1) + 1} / {count}</p>
            <button type="button" onClick={() => go(1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 transition hover:border-gold hover:text-gold" aria-label="Next review">
              <ArrowRight className="h-4 w-4" />
            </button>
          </Reveal>
        )}
      </div>

      <ReviewForm open={writing} onClose={closeForm} />
    </section>
  );
}
