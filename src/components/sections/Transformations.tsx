"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronsLeftRight } from "lucide-react";
import { useState } from "react";
import type { Transformation } from "@/content/schema";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Button, HeadingText, Placeholder, Reveal, SectionHeading, cn, luxeEase } from "../ui";

function CompareSlider({ t }: { t: Transformation }) {
  const [pos, setPos] = useState(50);

  return (
    <div className="relative aspect-[4/5] w-full touch-pan-y overflow-hidden rounded-[1.75rem] bg-cosmos ring-1 ring-gold/20 select-none sm:aspect-[5/6] lg:aspect-[4/4.6]">
      {/* After */}
      {t.image && <Image src={t.image} alt={`After: ${t.alt}`} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />}
      {/* Before (illustrative) */}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {t.beforeImage ? (
          <Image src={t.beforeImage} alt={`Before: ${t.alt}`} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
        ) : (
          t.image && (
            <Image
              src={t.image}
              alt={`Before (illustrative): ${t.alt}`}
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
              style={{ filter: t.beforeFilter }}
            />
          )
        )}
      </div>

      <span className="eyebrow absolute top-4 left-4 rounded-full bg-void/70 px-3 py-1.5 text-[0.58rem] text-starlight backdrop-blur">Before</span>
      <span className="eyebrow absolute top-4 right-4 rounded-full bg-space/85 px-3 py-1.5 text-[0.58rem] text-starlight backdrop-blur">After</span>

      {/* Handle */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }} aria-hidden>
        <div className="absolute inset-y-0 -translate-x-1/2 border-l border-starlight/90" />
        <div className="absolute top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold text-void shadow-[0_0_30px_rgb(220_183_111/0.6)]">
          <ChevronsLeftRight className="h-5 w-5" strokeWidth={1.5} />
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        className="ba-range absolute inset-0 h-full w-full"
        aria-label="Drag to compare before and after"
        aria-valuetext={`${Math.round(pos)}% before`}
      />
    </div>
  );
}

export function Transformations() {
  const { openBooking } = useBooking();
  const { transformations, sections } = useContent();
  const h = sections.transformations;
  const [active, setActive] = useState(0);
  const t = transformations[Math.min(active, transformations.length - 1)];
  if (!t) return null;

  return (
    <section id="transformations" className="grain relative overflow-hidden bg-[linear-gradient(to_bottom,transparent,rgb(5_4_14/0.8)_9rem,rgb(5_4_14/0.8)_calc(100%-9rem),transparent)] py-24 text-starlight sm:py-32 lg:py-40">
      <div className="nebula-cloud pointer-events-none absolute -bottom-40 -left-40 h-[36rem] w-[36rem] animate-drift opacity-70" aria-hidden />
      <div className="nebula-cloud pointer-events-none absolute -top-40 right-[-10rem] h-[28rem] w-[28rem] animate-drift opacity-40 [animation-delay:-7s]" aria-hidden />
      <div className="relative mx-auto grid max-w-[1440px] gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
        <div className="lg:col-span-7">
          <Reveal>
            <CompareSlider key={t.id} t={t} />
          </Reveal>
          <Placeholder className="mt-4 border-gold-light/50 bg-void/60 text-starlight/80">
            Illustrative demo — replace with real, consented client photos
          </Placeholder>
        </div>

        <div className="flex flex-col justify-center lg:col-span-5">
          <SectionHeading
            dark
            eyebrow={h.eyebrow}
            title={<HeadingText h={h} />}
            intro={h.intro}
          />

          <div role="tablist" aria-label="Choose a transformation" className="mt-10 space-y-2">
            {transformations.map((x, i) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all duration-500",
                  i === active ? "border-gold-light/50 bg-starlight/[0.06]" : "border-starlight/10 hover:border-starlight/30",
                )}
              >
                <span>
                  <span className="eyebrow block text-[0.56rem] text-gold-light/80">{x.category}</span>
                  <span className="mt-1 block font-serif text-2xl">{x.title}</span>
                </span>
                <span className={cn("font-serif text-sm italic transition-colors", i === active ? "text-gold-light" : "text-starlight/40")}>0{i + 1}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={t.id}
              className="mt-8 min-h-[5.5rem] text-sm leading-relaxed text-starlight/70 sm:text-base"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: luxeEase }}
            >
              {t.description}
            </motion.p>
          </AnimatePresence>

          <div className="mt-6">
            <Button variant="light" onClick={() => openBooking({ note: `Interested in a transformation like "${t.title}".` })}>
              Start Your Transformation
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
