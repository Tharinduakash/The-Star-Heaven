"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Placeholder, Reveal, Title, cn, useMoney } from "../ui";

export function Services() {
  const { openBooking } = useBooking();
  const { services, sections } = useContent();
  const money = useMoney();
  const [active, setActive] = useState(0);

  return (
    <section id="services" className="relative overflow-x-clip bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-14 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Title eyebrow={sections.services.eyebrow} h={sections.services} intro={sections.services.intro} />
        <Placeholder className="mt-6">Prices &amp; durations are placeholders</Placeholder>

        <div className="mt-12 grid gap-16 lg:mt-16 lg:grid-cols-12">
          {/* The photo follows the service under the pointer (large screens). */}
          <div className="hidden lg:col-span-5 lg:block" aria-hidden>
            <Reveal move="doorLeft" className="sticky top-28 aspect-[4/5] max-h-[calc(100svh-9rem)] w-full overflow-hidden rounded-lg bg-cosmos">
              {services.map((s, i) => s.image && (
                <Image key={s.id} src={s.image} alt="" fill fetchPriority={i === active ? "auto" : "low"} sizes="(max-width: 1024px) 1px, 40vw" className={cn("object-cover transition-opacity duration-700", i === active ? "opacity-100" : "opacity-0")} />
              ))}
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <ul className="border-t border-starlight/12">
              {services.map((s, i) => (
                <Reveal as="li" key={s.id} move={i % 2 ? "crossRight" : "right"} className="border-b border-starlight/12">
                  <button
                    type="button"
                    onClick={() => openBooking({ serviceId: s.id })}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex w-full gap-5 py-5 text-left sm:gap-7 sm:py-7"
                  >
                    <span className="relative block h-28 w-22 shrink-0 overflow-hidden rounded-md bg-cosmos sm:h-36 sm:w-28 lg:hidden">
                      {s.image && <Image src={s.image} alt={s.alt} fill sizes="112px" className="object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-col gap-x-6 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
                        <span className="font-serif text-2xl leading-tight text-starlight transition-colors duration-300 group-hover:text-gold-light sm:text-3xl">{s.name}</span>
                        <span className="shrink-0 text-base text-gold-light tabular-nums">
                          <span className="text-sm text-haze">from </span>
                          {money(s.price)}
                        </span>
                      </span>
                      <span className="mt-2 block max-w-lg text-base leading-relaxed text-haze max-sm:hidden">{s.description}</span>
                      <span className="mt-3 flex items-center justify-between text-sm text-lilac">
                        {s.duration}
                        <span className="flex items-center gap-1.5 transition-colors duration-300 group-hover:text-gold">
                          Book <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                      </span>
                    </span>
                  </button>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
