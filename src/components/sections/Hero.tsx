"use client";

import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { useContent } from "../ContentContext";
import { scrollToId, useBooking } from "../BookingContext";
import { Button, Reveal, cn, luxeEase } from "../ui";

const lineClass = {
  plain: "block",
  gold: "block font-light italic text-gold-shimmer",
  soft: "block font-light italic text-lilac",
};

/** The photo fades out at its edges (no colour is laid over it), so it sits in the night sky. */
const photoMask =
  "[mask-image:linear-gradient(to_bottom,transparent,#000_9%,#000_58%,transparent)] lg:[mask-image:linear-gradient(to_right,transparent,#000_34%),linear-gradient(to_bottom,#000_70%,transparent_96%)] lg:[mask-composite:intersect]";

/** The headline lines part as the visitor scrolls on: one to the left, the next to the right. */
function HeroLine({ progress, index, children }: { progress: MotionValue<number>; index: number; children: ReactNode }) {
  const side = index % 2 ? 1 : -1;
  const transform = useTransform(progress, (v) => {
    const k = Math.max(0, v - 0.12);
    return k ? `translateX(calc(${(side * k * 260).toFixed(1)}px * var(--move)))` : "none";
  });
  const opacity = useTransform(progress, [0.35, 0.85], [1, 0]);
  return (
    <motion.span className="scroll-move block overflow-hidden pb-[0.1em]" style={{ transform, opacity }}>
      {children}
    </motion.span>
  );
}

export function Hero() {
  const { openBooking } = useBooking();
  const { hero } = useContent();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // As the page scrolls on, the photo sinks back and slowly comes closer.
  const photoMove = useTransform(scrollYProgress, (v) => (v ? `translateY(${(v * 12).toFixed(2)}%) scale(${(1 + v * 0.14).toFixed(4)})` : "none"));

  return (
    <section id="home" ref={ref} className="relative isolate flex flex-col overflow-x-clip lg:min-h-[max(100svh,42rem)]">
      <motion.div
        className={cn("relative -z-10 mt-[4.75rem] h-[46svh] min-h-[18rem] w-full sm:h-[60svh] lg:absolute lg:mt-0 lg:inset-y-0 lg:right-0 lg:h-full lg:w-[60%]", photoMask)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      >
        <motion.div className="scroll-move absolute inset-0 origin-top" style={{ transform: photoMove }}>
          {hero.image && (
            <Image src={hero.image} alt={hero.imageAlt} fill preload fetchPriority="high" sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-top" />
          )}
        </motion.div>
      </motion.div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 max-lg:-mt-20 sm:max-lg:-mt-32 sm:px-8 lg:px-12 lg:pt-32 lg:pb-20">
        <h1 className="display text-[clamp(2.75rem,13vw,5.5rem)] text-starlight lg:text-[clamp(5rem,7.6vw,7.6rem)]">
          {hero.lines.map((l, i) => (
            <HeroLine key={i} progress={scrollYProgress} index={i}>
              <motion.span className={lineClass[l.style]} initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1.1, ease: luxeEase, delay: 0.15 + i * 0.1 }}>
                {l.text}
              </motion.span>
            </HeroLine>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: luxeEase, delay: 0.5 }}>
          <Reveal exitOnly move="zoom">
          {hero.subtitle && <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-lilac sm:mt-6 sm:text-lg lg:mt-8">{hero.subtitle}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:mt-9 min-[430px]:flex-row min-[430px]:items-center sm:gap-4">
            <Button size="lg" onClick={() => openBooking()}>
              {hero.primaryButton} <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => scrollToId("services")}>
              {hero.secondaryButton}
            </Button>
          </div>
          </Reveal>
        </motion.div>
      </div>
    </section>
  );
}
