"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useContent } from "../ContentContext";
import { Placeholder, Reveal, Stars, cn, luxeEase } from "../ui";

export function Testimonials() {
  const { testimonials, sections } = useContent();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const t = testimonials[index];

  const go = useCallback((d: number) => {
    setDir(d);
    setIndex((i) => (i + d + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (paused || testimonials.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => go(1), 7000);
    return () => clearInterval(id);
  }, [paused, go, testimonials.length]);

  if (!t) return null;

  return (
    <section id="reviews" className="relative overflow-hidden bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-24 sm:py-32 lg:py-40">
      <span className="display pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 text-[18rem] leading-none text-nebula/70 select-none sm:text-[26rem]" aria-hidden>
        “
      </span>
      <div
        className="relative mx-auto max-w-5xl px-5 text-center sm:px-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <Reveal>
          <p className="eyebrow flex items-center justify-center gap-3 text-gold">
            <span className="h-px w-8 bg-current" aria-hidden />
            {sections.reviews.eyebrow}
            <span className="h-px w-8 bg-current" aria-hidden />
          </p>
          <div className="mt-5 flex justify-center">
            <Placeholder>Sample reviews — replace with real client reviews</Placeholder>
          </div>
        </Reveal>

        <div className="relative mt-10 grid min-h-[20rem] place-items-center sm:min-h-[17rem]" aria-live="polite" aria-roledescription="carousel">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.figure
              key={t.id}
              className="flex flex-col items-center"
              initial={{ opacity: 0, x: dir * 40, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: dir * -40, filter: "blur(6px)" }}
              transition={{ duration: 0.7, ease: luxeEase }}
            >
              <Stars rating={t.rating} />
              <blockquote className="display mt-8 text-[1.75rem] leading-[1.2] text-starlight sm:text-4xl lg:text-[2.9rem]">
                “{t.quote.replace(/^Sample review — /, "")}”
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cosmos font-serif text-lg text-gold italic ring-1 ring-gold/40" aria-hidden>
                  {t.name.charAt(0)}
                </span>
                <span className="text-left">
                  <span className="block font-serif text-xl text-starlight">{t.name}</span>
                  <span className="eyebrow block text-[0.56rem] text-haze">{t.service}</span>
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="mt-12 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(-1)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 text-starlight transition hover:bg-gold hover:text-void"
            aria-label="Previous review"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-2">
            {testimonials.map((x, i) => (
              <button
                key={x.id}
                type="button"
                onClick={() => {
                  setDir(i > index ? 1 : -1);
                  setIndex(i);
                }}
                className="flex h-8 items-center"
                aria-label={`Show review ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
              >
                <span className={cn("block h-1 rounded-full transition-all duration-500", i === index ? "w-10 bg-gold" : "w-4 bg-starlight/20")} />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-starlight/20 text-starlight transition hover:bg-gold hover:text-void"
            aria-label="Next review"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
