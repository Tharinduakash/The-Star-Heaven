"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { HeadingText, Placeholder, Reveal, SectionHeading, cn, luxeEase } from "../ui";

export function Stylists() {
  const { openBooking } = useBooking();
  const { stylists, sections } = useContent();
  const h = sections.experts;

  return (
    <section id="experts" className="relative overflow-hidden bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-24 sm:py-32 lg:py-40">
      <p className="display pointer-events-none absolute top-16 -right-8 hidden text-[14rem] leading-none text-starlight/[0.04] italic select-none lg:block" aria-hidden>
        Artistry
      </p>
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow={h.eyebrow}
            title={<HeadingText h={h} />}
          />
          <Reveal delay={0.2} className="max-w-sm lg:pb-3">
            {h.intro && <p className="text-base leading-relaxed text-lilac">{h.intro}</p>}
            <Placeholder className="mt-4">Team names, photos &amp; bios to be provided</Placeholder>
          </Reveal>
        </div>

        <ul className="no-scrollbar -mx-5 mt-16 flex scroll-px-5 snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 lg:mt-20 lg:grid-cols-4 lg:gap-6">
          {stylists.map((s, i) => (
            <motion.li
              key={s.id}
              className={cn("group w-[78%] shrink-0 snap-start sm:w-auto", i % 2 === 1 && "lg:mt-20")}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1, ease: luxeEase, delay: i * 0.1 }}
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[1.75rem] bg-cosmos ring-1 ring-starlight/10 transition-shadow duration-700 group-hover:shadow-[0_0_60px_-12px_rgb(220_183_111/0.45)] group-hover:ring-gold/40">
                {s.image && <Image
                  src={s.image}
                  alt={s.alt}
                  fill
                  sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 23vw"
                  className="object-cover grayscale-[35%] transition-all duration-[1.2s] ease-luxe group-hover:scale-105 group-hover:grayscale-0"
                />}
                <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void/40 to-transparent" />
                <span className="absolute bottom-4 left-5 font-serif text-5xl text-starlight/90 italic">0{i + 1}</span>
              </div>
              <div className="mt-6">
                <p className="eyebrow text-[0.6rem] text-gold">{s.specialization}</p>
                <h3 className="mt-2 font-serif text-[2rem] leading-none text-starlight">{s.role}</h3>
                <p className="mt-2 text-sm text-haze italic">{s.name}</p>
                <p className="mt-4 text-sm leading-relaxed text-lilac">{s.bio}</p>
                <p className="mt-3 text-xs tracking-wide text-haze">{s.experience}</p>
                <button
                  type="button"
                  onClick={() => openBooking({ stylistId: s.id })}
                  className="mt-5 inline-flex h-11 items-center gap-3 rounded-full border border-starlight/20 px-5 text-[0.64rem] font-medium tracking-[0.16em] text-starlight uppercase transition-all duration-500 hover:border-gold hover:bg-gold hover:text-void"
                >
                  Book with {s.role.split(" ")[0]}
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
