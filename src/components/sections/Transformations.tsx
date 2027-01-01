"use client";

import Image from "next/image";
import { animate, useInView, useReducedMotion, type AnimationPlaybackControls } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Transformation } from "@/content/schema";
import type { PublicReview } from "@/lib/reviews";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Button, Placeholder, Reveal, Title, cn, luxeEase } from "../ui";

const MAX_SHOWN = 6;
type Item = Transformation & { client?: string };

function Tag({ children, className }: { children: string; className: string }) {
  return <span className={cn("pointer-events-none absolute bottom-4 rounded bg-void/75 px-3 py-1.5 text-sm text-starlight", className)}>{children}</span>;
}

/** Drag to compare: for two photos taken from the same position. */
function Slider({ t }: { t: Item }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const intro = useRef<AnimationPlaybackControls | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduce = useReducedMotion();

  // One slow sweep when it first appears shows that the picture can be dragged.
  useEffect(() => {
    if (!inView || reduce) return;
    intro.current = animate(50, [50, 82, 28, 50], { duration: 3.2, ease: "easeInOut", delay: 0.3, onUpdate: setPos });
    return () => intro.current?.stop();
  }, [inView, reduce]);

  return (
    <div ref={ref} className="absolute inset-0 touch-pan-y select-none">
      {t.image && <Image src={t.image} alt={`After: ${t.alt}`} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-top" />}
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {(t.beforeImage || t.image) && (
          <Image src={t.beforeImage || t.image} alt={`Before: ${t.alt}`} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-top" style={t.beforeImage ? undefined : { filter: t.beforeFilter }} />
        )}
      </div>
      <Tag className="left-4">Before</Tag>
      <Tag className="right-4">After</Tag>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-starlight" style={{ left: `${pos}%` }} aria-hidden>
        <span className="absolute top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-starlight bg-void/60 text-starlight backdrop-blur">
          <MoveHorizontal className="h-5 w-5" strokeWidth={1.5} />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={pos}
        onPointerDown={() => intro.current?.stop()}
        onKeyDown={() => intro.current?.stop()}
        onChange={(e) => {
          intro.current?.stop();
          setPos(Number(e.target.value));
        }}
        className="ba-range absolute inset-0 h-full w-full"
        aria-label="Drag to compare before and after"
        aria-valuetext={`${Math.round(pos)}% before`}
      />
    </div>
  );
}

/** Two separate photos next to each other: for photos taken from different positions. */
function SideBySide({ t }: { t: Item }) {
  return (
    <div className="absolute inset-0 grid grid-cols-2 gap-1">
      {([["Before", t.beforeImage], ["After", t.image]] as const).map(([label, src]) => (
        <div key={label} className="relative overflow-hidden">
          <Image src={src} alt={`${label}: ${t.alt}`} fill sizes="(max-width: 1024px) 50vw, 30vw" className="object-cover" />
          <Tag className="left-4">{label}</Tag>
        </div>
      ))}
    </div>
  );
}

export function Transformations({ clientReviews }: { clientReviews: PublicReview[] }) {
  const { openBooking } = useBooking();
  const { transformations, sections } = useContent();
  const h = sections.transformations;
  const [active, setActive] = useState(0);

  // Approved client photos come first, then the ones chosen in the admin panel.
  const items = useMemo<Item[]>(() => {
    const fromClients = clientReviews
      .filter((r) => r.before && r.after.length)
      .map((r) => ({ id: r.id, title: r.service || "Client transformation", category: "Client photo", description: r.quote, image: r.after[0], beforeImage: r.before, alt: `hair of ${r.name}`, beforeFilter: "", layout: "side" as const, client: r.name }));
    return [...fromClients, ...transformations].slice(0, MAX_SHOWN);
  }, [clientReviews, transformations]);

  const t = items[Math.min(active, items.length - 1)];
  if (!t) return null;

  return (
    <section id="transformations" className="relative overflow-x-clip bg-[linear-gradient(to_bottom,transparent,rgb(5_4_14/0.85)_10rem,rgb(5_4_14/0.85)_calc(100%-10rem),transparent)] py-14 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Title eyebrow={h.eyebrow} h={h} intro={h.intro} />

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          <Reveal move="doorLeft" className="lg:col-span-7">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cosmos sm:aspect-square">
              {t.layout === "side" && t.beforeImage && t.image ? <SideBySide key={t.id} t={t} /> : <Slider key={t.id} t={t} />}
            </div>
            {!t.client && <Placeholder className="mt-4">Illustrative photos - replace with real client photos</Placeholder>}
          </Reveal>

          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <Reveal move="right" aria-live="polite">
              <p className="text-base text-gold-light">{t.category}</p>
              <h3 className="mt-2 font-serif text-4xl leading-tight text-starlight sm:text-5xl">{t.title}</h3>
              <p className="mt-5 max-w-md text-base leading-relaxed break-words text-lilac">{t.client ? `“${t.description}”` : t.description}</p>
              {t.client && <p className="mt-3 text-gold-light">{t.client}</p>}
              <Button className="mt-8" onClick={() => openBooking({ note: `Interested in a transformation like "${t.title}".` })}>
                Book this change
              </Button>
            </Reveal>

            {items.length > 1 && (
              <ul className="grid grid-cols-3 gap-3" aria-label="Choose a transformation">
                {items.map((x, i) => (
                  <Reveal as="li" key={x.id} move="flip" delay={i * 0.1}>
                    <button type="button" aria-pressed={x === t} aria-label={x.title} onClick={() => setActive(i)} className="group block w-full text-left">
                      <span className={cn("relative block aspect-[4/5] overflow-hidden rounded-md bg-cosmos ring-1 transition duration-500", x === t ? "ring-gold" : "ring-starlight/10")}>
                        {x.image && <Image src={x.image} alt="" fill sizes="(max-width: 1024px) 30vw, 12vw" className="object-cover object-top" />}
                        <span className={cn("absolute inset-0 bg-void transition-opacity duration-500", x === t ? "opacity-0" : "opacity-55 group-hover:opacity-20")} style={{ transitionTimingFunction: `cubic-bezier(${luxeEase.join(",")})` }} />
                      </span>
                      <span className={cn("mt-2 block text-sm leading-snug transition-colors", x === t ? "text-gold-light" : "text-haze group-hover:text-starlight")}>{x.title}</span>
                    </button>
                  </Reveal>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
