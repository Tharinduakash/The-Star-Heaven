"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { HeadingText, Placeholder, Reveal, SectionHeading, luxeEase, useMoney } from "../ui";

export function Services() {
  const { openBooking } = useBooking();
  const { services, sections } = useContent();
  const money = useMoney();
  const h = sections.services;

  return (
    <section id="services" className="relative bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow={h.eyebrow}
            title={<HeadingText h={h} />}
          />
          <Reveal delay={0.2} className="max-w-sm lg:pb-3">
            {h.intro && <p className="text-base leading-relaxed text-lilac">{h.intro}</p>}
            <Placeholder className="mt-4">Prices &amp; durations are placeholders</Placeholder>
          </Reveal>
        </div>

        <ul className="no-scrollbar -mx-5 mt-14 flex scroll-px-5 snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:mt-20 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
          {services.map((s, i) => (
            <motion.li
              key={s.id}
              className="group w-[82%] shrink-0 snap-start min-[430px]:w-[70%] sm:w-auto"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, ease: luxeEase, delay: (i % 4) * 0.08 }}
            >
              <article className="flex h-full flex-col transition-transform duration-700 ease-luxe lg:hover:-translate-y-2 lg:even:translate-y-0">
                <div className="spotlight relative aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-cosmos ring-1 ring-starlight/10 transition-shadow duration-700 group-hover:shadow-[0_20px_60px_-20px_rgb(127_98_255/0.7)] group-hover:ring-gold/40">
                  {s.image && <Image
                    src={s.image}
                    alt={s.alt}
                    fill
                    sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 23vw"
                    className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-110"
                  />}
                  <div className="absolute inset-0 bg-gradient-to-t from-void/85 via-void/10 to-transparent transition-opacity duration-700 lg:from-void/75 lg:group-hover:from-void/90" />
                  <span className="absolute top-5 left-5 font-serif text-sm text-starlight/80 italic">0{i + 1}</span>
                  <span className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-starlight/15 text-starlight opacity-0 backdrop-blur transition-all duration-500 group-hover:opacity-100 max-lg:opacity-100" aria-hidden>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <h3 className="font-serif text-[1.9rem] leading-none text-starlight">{s.name}</h3>
                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-luxe lg:group-hover:grid-rows-[1fr] lg:group-focus-within:grid-rows-[1fr]">
                      <p className="hidden overflow-hidden text-sm leading-relaxed text-starlight/80 lg:block">
                        <span className="block pt-3">{s.description}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-lilac lg:hidden">{s.description}</p>

                <div className="mt-4 flex items-center justify-between border-b border-starlight/10 pb-4 text-sm">
                  <span className="text-starlight">
                    <span className="eyebrow mr-1.5 text-[0.56rem] text-haze">From</span>
                    <span className="font-serif text-xl">{money(s.price)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-haze">
                    <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
                    {s.duration}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openBooking({ serviceId: s.id })}
                  className="mt-4 flex items-center justify-between text-[0.68rem] font-medium tracking-[0.18em] text-starlight uppercase transition-colors hover:text-gold"
                >
                  Book This Service
                  <span className="relative h-px w-10 overflow-hidden bg-starlight/20">
                    <span className="absolute inset-0 -translate-x-full bg-gold transition-transform duration-700 ease-luxe group-hover:translate-x-0" />
                  </span>
                </button>
              </article>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
