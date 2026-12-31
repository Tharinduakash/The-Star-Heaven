"use client";

import Image from "next/image";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useContent } from "../ContentContext";
import { ClipReveal, Placeholder, Reveal } from "../ui";

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, { duration: 2.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} aria-label={`${value.toLocaleString("en-US")}${suffix}`}>
      <span aria-hidden>
        {(reduce && inView ? value : n).toLocaleString("en-US")}
        <span className="text-gold">{suffix}</span>
      </span>
    </span>
  );
}

function CollageImage({ src, alt, sizes }: { src?: string; alt?: string; sizes: string }) {
  return src ? <Image src={src} alt={alt ?? ""} fill sizes={sizes} className="object-cover" /> : <div className="absolute inset-0 bg-cosmos" />;
}

export function Intro() {
  const { about, settings } = useContent();
  const [a, b, c] = about.images;
  return (
    <section id="about" className="relative overflow-hidden py-24 sm:py-32 lg:py-40">
      <div className="nebula-cloud pointer-events-none absolute top-1/3 -right-40 h-[30rem] w-[30rem] animate-drift opacity-50" aria-hidden />
      <div className="mx-auto grid max-w-[1440px] gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
        {/* Collage */}
        <div className="relative lg:col-span-6">
          <div className="grid grid-cols-12 gap-3 sm:gap-5">
            <ClipReveal className="col-span-7 overflow-hidden rounded-t-[999px] rounded-b-3xl">
              <div className="relative aspect-[3/4.4]">
                <CollageImage src={a?.src} alt={a?.alt} sizes="(max-width: 1024px) 58vw, 30vw" />
              </div>
            </ClipReveal>
            <div className="col-span-5 flex flex-col gap-3 pt-16 sm:gap-5 sm:pt-24">
              <ClipReveal delay={0.15} className="overflow-hidden rounded-3xl">
                <div className="relative aspect-square">
                  <CollageImage src={b?.src} alt={b?.alt} sizes="(max-width: 1024px) 40vw, 20vw" />
                </div>
              </ClipReveal>
              <ClipReveal delay={0.3} className="overflow-hidden rounded-3xl">
                <div className="relative aspect-[4/5]">
                  <CollageImage src={c?.src} alt={c?.alt} sizes="(max-width: 1024px) 40vw, 20vw" />
                </div>
              </ClipReveal>
            </div>
          </div>
          {about.quote && (
            <Reveal delay={0.4} className="absolute -bottom-8 left-4 max-w-[15rem] glass rounded-2xl p-5 shadow-2xl shadow-violet/20 sm:left-10 sm:p-6">
              <p className="font-serif text-xl leading-snug text-starlight italic sm:text-2xl">“{about.quote}”</p>
            </Reveal>
          )}
        </div>

        {/* Story */}
        <div className="flex flex-col justify-center lg:col-span-5 lg:col-start-8">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold">
              <span className="h-px w-8 bg-current" aria-hidden />
              {about.eyebrow}
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="display mt-5 text-[2.6rem] text-starlight sm:text-6xl lg:text-[4.4rem]">
              {about.title} <br />
              <em className="font-light text-gold-shimmer">{about.accent}</em>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-7 text-base leading-relaxed whitespace-pre-line text-lilac sm:text-lg">{about.story}</p>
          </Reveal>

          {about.pillars.length > 0 && (
            <div className="mt-10 space-y-6 border-t border-starlight/10 pt-8">
              {about.pillars.map((p, i) => (
                <Reveal key={i} delay={0.1 * i} className="flex gap-5">
                  <span className="font-serif text-sm text-gold italic">0{i + 1}</span>
                  <div>
                    <h3 className="font-serif text-2xl text-starlight">{p.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-haze">{p.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      {settings.stats.length > 0 && (
        <div className="mx-auto mt-28 max-w-[1440px] px-5 sm:px-8 lg:mt-36 lg:px-12">
          <div className="relative grid grid-cols-1 divide-y divide-starlight/10 border-y border-starlight/10 sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
            {settings.stats.map((s, i) => (
              <Reveal key={i} delay={i * 0.1} className="flex flex-col items-center py-10 text-center sm:py-12">
                <p className="display text-6xl text-starlight lg:text-7xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </p>
                <p className="eyebrow mt-4 text-haze">{s.label}</p>
              </Reveal>
            ))}
            <Placeholder className="absolute -top-3 left-1/2 -translate-x-1/2">Sample figures</Placeholder>
          </div>
        </div>
      )}
    </section>
  );
}
