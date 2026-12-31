"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Button, HeadingText, Placeholder, Reveal, SectionHeading, cn, luxeEase, useMoney } from "../ui";

export function Packages() {
  const { openBooking } = useBooking();
  const { packages, sections } = useContent();
  const money = useMoney();
  const h = sections.packages;
  if (!packages.length) return null;

  return (
    <section id="packages" className="relative py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          align="center"
          eyebrow={h.eyebrow}
          title={<HeadingText h={h} />}
          intro={h.intro}
        />
        <Reveal className="mt-6 flex justify-center">
          <Placeholder>Package contents &amp; prices are placeholders</Placeholder>
        </Reveal>

        <div className="mt-16 grid gap-6 lg:mt-20 lg:grid-cols-2 lg:gap-8">
          {packages.map((p, i) => (
            <motion.article
              key={p.id}
              className={cn(
                "glass spotlight group grid overflow-hidden rounded-[2rem] transition-shadow duration-700 hover:shadow-[0_30px_80px_-30px_rgb(127_98_255/0.7)] sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]",
                i === 0 && "border-gold/30",
              )}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, ease: luxeEase, delay: (i % 2) * 0.1 }}
            >
              <div className="relative aspect-[16/11] overflow-hidden sm:aspect-auto sm:min-h-[26rem]">
                {p.image && <Image
                  src={p.image}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 22vw"
                  className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-105"
                />}
                {i === 0 && (
                  <span className="eyebrow absolute top-4 left-4 rounded-full bg-gold px-3 py-1.5 text-[0.56rem] text-void">
                    Signature
                  </span>
                )}
              </div>
              <div className="flex flex-col p-7 sm:p-8 lg:p-10">
                <p className="font-serif text-sm text-gold italic">Package 0{i + 1}</p>
                <h3 className="mt-2 font-serif text-[2.2rem] leading-none text-starlight">{p.name}</h3>
                <p className="mt-2 text-sm text-haze">{p.tagline}</p>
                <ul className="mt-6 space-y-2.5">
                  {p.includes.map((inc) => (
                    <li key={inc} className="flex items-start gap-3 text-sm text-lilac">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                      {inc}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
                  <p>
                    <span className="eyebrow block text-[0.56rem] text-haze">From</span>
                    <span className="font-serif text-3xl text-starlight">{money(p.price)}</span>
                  </p>
                  <Button size="sm" onClick={() => openBooking({ serviceId: p.serviceId, note: `Package: ${p.name}` })}>
                    Book Package
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
