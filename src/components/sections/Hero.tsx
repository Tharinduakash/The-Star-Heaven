"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Clock, Scissors } from "lucide-react";
import { useRef, type ComponentType, type ReactNode } from "react";
import { openStatus, whatsappLink } from "@/lib/booking";
import { useContent } from "../ContentContext";
import { scrollToId, useBooking } from "../BookingContext";
import { WhatsAppIcon } from "../icons";
import { useNow } from "../useNow";
import { Button, cn, luxeEase } from "../ui";

const lineClass = {
  plain: "block",
  gold: "block font-light italic text-gold-shimmer",
  soft: "block font-light italic text-lilac",
};

/** The photo fades out at its edges (no colour is laid over it), so it sits in the night sky. */
const photoMask =
  "[mask-image:linear-gradient(to_bottom,transparent,#000_9%,#000_58%,transparent)] lg:[mask-image:linear-gradient(to_right,transparent,#000_34%),linear-gradient(to_bottom,#000_70%,transparent_96%)] lg:[mask-composite:intersect]";

export function Hero() {
  const { openBooking } = useBooking();
  const { settings: site, hero } = useContent();
  const now = useNow();
  const status = now && openStatus(site, now);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "10%"]);

  return (
    <section id="home" ref={ref} className="relative isolate z-10 flex flex-col overflow-x-clip lg:min-h-[max(calc(100svh-4.5rem),42rem)]">
      <motion.div
        className={cn("relative -z-10 mt-[4.75rem] h-[46svh] min-h-[18rem] w-full sm:h-[60svh] lg:absolute lg:mt-0 lg:inset-y-0 lg:right-0 lg:h-full lg:w-[60%]", photoMask)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      >
        <motion.div className="absolute inset-0" style={{ y: photoY }}>
          {hero.image && (
            <Image src={hero.image} alt={hero.imageAlt} fill preload fetchPriority="high" sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover object-top" />
          )}
        </motion.div>
      </motion.div>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 max-lg:-mt-20 sm:max-lg:-mt-32 sm:px-8 lg:px-12 lg:pt-32 lg:pb-16">
        <h1 className="display text-[clamp(2.75rem,13vw,5.5rem)] text-starlight lg:text-[clamp(5rem,7.6vw,7.6rem)]">
          {hero.lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.1em]">
              <motion.span className={lineClass[l.style]} initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1.1, ease: luxeEase, delay: 0.15 + i * 0.1 }}>
                {l.text}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: luxeEase, delay: 0.5 }}>
          {hero.subtitle && <p className="mt-4 max-w-md text-base leading-relaxed text-pretty text-lilac sm:mt-6 sm:text-lg lg:mt-8">{hero.subtitle}</p>}
          <div className="mt-6 flex flex-col gap-3 sm:mt-9 min-[430px]:flex-row min-[430px]:items-center sm:gap-4">
            <Button size="lg" onClick={() => openBooking()}>
              {hero.primaryButton} <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => scrollToId("services")}>
              {hero.secondaryButton}
            </Button>
          </div>
        </motion.div>
      </div>

      {/* On large screens the panel hangs over the section's bottom edge, so the photo ends behind it.
          Phones get one slim row: the first item is left out because the logo and subtitle already say it. */}
      <motion.div
        className="mx-auto mt-6 w-full max-w-[1440px] px-5 pb-2 sm:mt-14 sm:pb-8 sm:px-8 lg:mt-4 lg:-mb-12 lg:px-12 lg:pb-0"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: luxeEase, delay: 0.7 }}
      >
        <div className="grid grid-cols-2 divide-x divide-starlight/10 overflow-hidden rounded-2xl border border-gold/25 bg-void/75 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)] backdrop-blur-xl md:grid-cols-[1.1fr_1fr_0.9fr]">
          <div className={cn(infoCell, "max-md:hidden")}>
            <InfoIcon icon={Scissors} />
            <InfoText label={hero.noteTitle}>{hero.noteText}</InfoText>
          </div>
          <div className={infoCell}>
            <InfoIcon icon={Clock} />
            <InfoText
              label={
                <>
                  Today
                  {status?.open && (
                    <span className="relative flex h-2 w-2" aria-hidden>
                      <span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping" />
                      <span className="relative h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                  )}
                </>
              }
            >
              {status?.label}
            </InfoText>
          </div>
          <a
            href={whatsappLink(site, `Hello ${site.brand.name}!`)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(infoCell, "group transition-colors duration-500 hover:bg-gold/10 focus-visible:-outline-offset-4")}
          >
            <InfoIcon icon={WhatsAppIcon} />
            <InfoText label="Questions?">Chat on WhatsApp</InfoText>
            <ArrowUpRight className="ml-auto h-5 w-5 max-xl:hidden shrink-0 text-gold transition-transform duration-500 ease-luxe group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.5} aria-hidden />
          </a>
        </div>
      </motion.div>
    </section>
  );
}

const infoCell = "flex items-center gap-4 px-3 py-3 min-[380px]:px-4 sm:px-5 sm:py-4 md:max-lg:flex-col md:max-lg:items-start md:max-lg:px-4 md:py-5 lg:gap-3 lg:px-5 xl:gap-5 xl:px-8";

function InfoIcon({ icon: Icon }: { icon: ComponentType<{ className?: string; strokeWidth?: number }> }) {
  return (
    <span className="grid h-11 w-11 shrink-0 max-sm:hidden place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold-light xl:h-13 xl:w-13" aria-hidden>
      <Icon className="h-5 w-5" strokeWidth={1.4} />
    </span>
  );
}

function InfoText({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-sm text-gold-light">{label}</p>
      <p className="mt-0.5 font-serif text-base leading-6 min-[380px]:text-[1.0625rem] max-sm:min-h-6 sm:min-h-7 sm:leading-7 text-balance text-starlight lining-nums first-letter:uppercase sm:text-xl md:text-lg xl:text-xl min-[1440px]:text-2xl">{children}</p>
    </div>
  );
}

/** The services on the storefront window, drifting past with the logo's star between them. */
export function Marquee() {
  const words = useContent().hero.marquee;
  if (!words.length) return null;
  return (
    <div className="relative overflow-hidden py-6 [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)] sm:py-10 lg:pt-28 lg:pb-12" aria-hidden>
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {words.map((w, i) => (
              <span key={i} className="flex items-center font-serif text-3xl whitespace-nowrap sm:text-4xl lg:text-5xl">
                <span className={i % 2 ? "font-light text-gold-light italic" : "text-starlight"}>{w}</span>
                <svg viewBox="0 0 24 24" className="mx-7 h-4 w-4 fill-gold sm:mx-9 lg:mx-12 lg:h-5 lg:w-5">
                  <path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0Z" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
