"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useContent } from "../ContentContext";
import { scrollToId, useBooking } from "../BookingContext";
import { StarMark } from "../Starfield";
import { Button, luxeEase } from "../ui";

const lineClass = {
  plain: "block",
  gold: "block font-light italic text-gold-shimmer",
  soft: "block font-light italic text-lilac",
};

export function Hero() {
  const { openBooking } = useBooking();
  const { settings: site, hero } = useContent();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const insetY = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);

  // pointer position over the hero, -0.5 … 0.5, eased with springs
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const cloudAX = useTransform(sx, (v) => v * 120);
  const cloudAY = useTransform(sy, (v) => v * 90);
  const cloudBX = useTransform(sx, (v) => v * -80);
  const cloudBY = useTransform(sy, (v) => v * -60);
  const tiltX = useTransform(sy, (v) => v * -7);
  const tiltY = useTransform(sx, (v) => v * 9);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      id="home"
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative overflow-hidden pt-28 sm:pt-32 lg:min-h-[100svh] lg:pt-36"
    >
      {/* nebula clouds that drift with the pointer */}
      <motion.div className="pointer-events-none absolute -top-40 right-[-12%] h-[46rem] w-[46rem]" style={{ x: cloudAX, y: cloudAY }} aria-hidden>
        <div className="nebula-cloud h-full w-full animate-drift opacity-90" />
      </motion.div>
      <motion.div className="pointer-events-none absolute bottom-[-18rem] left-[-14rem] h-[34rem] w-[34rem]" style={{ x: cloudBX, y: cloudBY }} aria-hidden>
        <div className="nebula-cloud h-full w-full animate-drift opacity-60 [animation-delay:-9s]" />
      </motion.div>

      <div className="relative mx-auto grid max-w-[1440px] gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:pb-24">
        {/* Copy */}
        <div className="relative z-10 flex flex-col justify-center lg:col-span-6 lg:pr-6">
          <motion.p
            className="eyebrow flex items-center gap-3 text-gold"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: luxeEase, delay: 0.2 }}
          >
            <StarMark className="h-4 w-4 animate-twinkle" />
            {site.brand.name} · {site.brand.tagline}
          </motion.p>

          <h1 className="display mt-7 text-[3.2rem] text-starlight min-[390px]:text-[3.6rem] sm:text-7xl lg:text-[5.6rem] xl:text-[6.6rem]">
            {hero.lines.map((l, i) => (
              <span key={i} className="block overflow-hidden pb-[0.1em]">
                <motion.span
                  className={lineClass[l.style]}
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, ease: luxeEase, delay: 0.35 + i * 0.12 }}
                >
                  {l.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: luxeEase, delay: 0.95 }}
          >
            {hero.subtitle && <p className="mt-8 max-w-md text-base leading-relaxed text-lilac sm:text-lg">{hero.subtitle}</p>}
            <div className="mt-10 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:items-center sm:gap-4">
              <Button size="lg" onClick={() => openBooking()}>
                <span className="relative z-10 flex items-center gap-2">
                  {hero.primaryButton}
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Button>
              <Button size="lg" variant="outline" onClick={() => scrollToId("services")}>
                {hero.secondaryButton}
              </Button>
            </div>
          </motion.div>

          <motion.div
            className="mt-14 hidden items-center gap-6 sm:flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.3 }}
          >
            <div className="flex -space-x-3">
              {hero.avatars.filter(Boolean).map((src, i) => (
                <span key={i} className="relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-space">
                  <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                </span>
              ))}
            </div>
            <p className="max-w-[15rem] text-sm leading-snug text-haze">
              <span className="font-serif text-lg text-starlight italic">{hero.noteTitle}</span>
              <br />
              {hero.noteText}
            </p>
          </motion.div>
        </div>

        {/* Imagery — tilts gently toward the pointer */}
        <motion.div className="relative lg:col-span-6 [perspective:1200px]">
          <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="relative [transform-style:preserve-3d]">
            {/* gold orbit around the arch */}
            <div className="pointer-events-none absolute -inset-4 hidden sm:block lg:-inset-6" aria-hidden>
              <div className="absolute inset-0 rounded-t-[999px] border border-gold/25 shadow-[0_0_60px_-10px_rgb(127_98_255/0.6)]" />
              <motion.div
                className="absolute top-1/2 left-1/2 h-[108%] w-[108%] -translate-x-1/2 -translate-y-1/2"
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
              >
                <StarMark className="absolute top-0 left-1/2 h-6 w-6 -translate-x-1/2 drop-shadow-[0_0_8px_rgb(242_222_170/0.9)]" />
              </motion.div>
            </div>

            <motion.div
              className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] overflow-hidden arch bg-cosmos lg:ml-auto lg:aspect-[4/5.4] lg:max-w-none"
              initial={{ clipPath: "inset(100% 0% 0% 0% round 999px 999px 0 0)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 0 0)" }}
              transition={{ duration: 1.6, ease: luxeEase, delay: 0.2 }}
            >
              <motion.div className="absolute inset-[-6%_0]" style={{ y: imgY }}>
                <motion.div
                  className="relative h-full w-full"
                  initial={{ scale: 1.18 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 2.2, ease: luxeEase, delay: 0.2 }}
                >
                  {hero.image && <Image
                    src={hero.image}
                    alt={hero.imageAlt}
                    fill
                    preload
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 92vw, 46vw"
                    className="object-cover object-[50%_35%]"
                  />}
                </motion.div>
              </motion.div>
              {/* violet night tint so the photo sits inside the galaxy */}
              <div className="absolute inset-0 bg-gradient-to-t from-void/70 via-nebula/20 to-violet/10 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-tr from-violet/25 via-transparent to-orchid/20 mix-blend-screen" />
            </motion.div>
          </motion.div>

          {/* rotating badge */}
          <motion.div
            className="glass absolute top-6 left-0 hidden h-32 w-32 items-center justify-center rounded-full shadow-xl shadow-black/40 sm:flex lg:-left-10 lg:top-16"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: luxeEase, delay: 1.2 }}
            aria-hidden
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-[spin_22s_linear_infinite] motion-reduce:animate-none">
              <defs>
                <path id="circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text className="fill-gold-light text-[9px] tracking-[0.28em] uppercase">
                <textPath href="#circle">{hero.badgeText}</textPath>
              </text>
            </svg>
            <Image src={site.brand.emblem} alt="" width={256} height={262} unoptimized className="h-14 w-auto drop-shadow-[0_0_14px_rgb(220_183_111/0.6)]" />
          </motion.div>

          {/* inset image */}
          {hero.insetImage && <motion.div
            className="absolute -bottom-6 left-0 hidden w-40 overflow-hidden rounded-[2rem] border border-gold/30 shadow-2xl shadow-violet/30 md:block lg:-left-16 lg:w-48 xl:w-56"
            style={{ y: insetY }}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: luxeEase, delay: 1 }}
          >
            <div className="relative aspect-[3/4]">
              <Image src={hero.insetImage} alt={hero.insetAlt} fill sizes="224px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-violet/30 to-transparent mix-blend-screen" />
            </div>
          </motion.div>}

          {/* editorial caption */}
          <div className="mt-5 flex items-center justify-between text-haze lg:absolute lg:-bottom-12 lg:right-0 lg:mt-0 lg:w-full lg:justify-end lg:gap-10">
            <p className="eyebrow text-[0.6rem]">{hero.captionLeft}</p>
            <p className="font-serif text-sm italic">{hero.captionRight}</p>
          </div>
        </motion.div>
      </div>

      {/* vertical side text */}
      <p className="eyebrow pointer-events-none absolute top-1/2 right-4 hidden origin-right -translate-y-1/2 rotate-90 text-[0.58rem] text-haze/70 2xl:block" aria-hidden>
        {hero.sideText}
      </p>

      {/* scroll indicator */}
      <button
        type="button"
        onClick={() => scrollToId("about")}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-haze transition hover:text-gold lg:flex"
        aria-label="Scroll to introduction"
      >
        <span className="eyebrow text-[0.55rem]">Scroll</span>
        <span className="relative flex h-10 w-6 justify-center rounded-full border border-current/40">
          <motion.span
            className="mt-2 h-2 w-0.5 rounded-full bg-current"
            animate={{ y: [0, 12, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        <ArrowDown className="sr-only" />
      </button>
    </section>
  );
}

/** The services on the storefront window, scrolling past like a constellation. */
export function Marquee() {
  const words = useContent().hero.marquee;
  if (!words.length) return null;
  const row = [...words, ...words];
  return (
    <div className="relative z-10 overflow-hidden border-y border-gold/20 bg-[linear-gradient(90deg,rgb(43_31_99/0.85),rgb(20_16_50/0.9)_50%,rgb(43_31_99/0.85))] py-5 text-starlight backdrop-blur" aria-hidden>
      <div className="flex w-max animate-marquee">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-8 px-4 font-serif text-2xl italic sm:text-3xl">
            {w}
            <StarMark className="h-4 w-4 not-italic" />
          </span>
        ))}
      </div>
    </div>
  );
}
