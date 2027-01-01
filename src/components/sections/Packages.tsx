"use client";

import Image from "next/image";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { PhotoVeil, Placeholder, Reveal, Tilt, Title, buttonClasses, cn, photoHover, useMoney } from "../ui";

const cardMoves = ["spin", "flip", "zoom", "flip"] as const;

export function Packages() {
  const { openBooking } = useBooking();
  const { packages, sections } = useContent();
  const money = useMoney();
  const h = sections.packages;
  if (!packages.length) return null;

  return (
    <section id="packages" className="relative overflow-x-clip py-14 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Title eyebrow={h.eyebrow} h={h} intro={h.intro} />
        <Placeholder className="mt-6">Package contents &amp; prices are placeholders</Placeholder>

        {/* Cards turn and grow in place on phones (--move 0), so the swipe row never scrolls by itself. */}
        {/* Phones: swipe sideways, with the next card peeking in. Larger screens: a grid. */}
        <ul className={cn("no-scrollbar max-sm:[--move:0] mt-8 gap-x-4 max-sm:-mx-5 max-sm:flex max-sm:snap-x max-sm:snap-mandatory max-sm:scroll-px-5 max-sm:overflow-x-auto max-sm:overflow-y-hidden max-sm:px-5 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 lg:mt-16", packages.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
          {packages.map((p, i) => (
            <Reveal as="li" key={p.id} move={cardMoves[i % cardMoves.length]} delay={(i % 4) * 0.08} className="max-sm:w-[80%] max-sm:shrink-0 max-sm:snap-start sm:h-full">
              {/* The whole card books the package; the button is the accessible control. */}
              <Tilt className="h-full" max={5}>
              <article className="group relative flex h-full flex-col">
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cosmos">
                  {p.image && <Image src={p.image} alt={p.alt} fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 46vw, 24vw" className={photoHover} />}
                  <PhotoVeil />
                  <h3 className="absolute inset-x-6 bottom-6 font-serif text-3xl leading-none text-starlight">{p.name}</h3>
                </div>
                <p className="mt-5 text-base text-lilac">{p.tagline}</p>
                <ul className="mt-4 mb-6 divide-y divide-starlight/8 border-y border-starlight/8 text-sm text-haze">
                  {p.includes.map((inc) => <li key={inc} className="py-2.5">{inc}</li>)}
                </ul>
                <div className="mt-auto flex items-center justify-between gap-3">
                  <p className="text-lg text-gold-light tabular-nums">{money(p.price)}</p>
                  <button type="button" onClick={() => openBooking({ serviceId: p.serviceId, note: `Package: ${p.name}` })} className={buttonClasses({ variant: "outline", size: "sm", className: "static after:absolute after:inset-0" })} aria-label={`Book ${p.name}`}>
                    Book
                  </button>
                </div>
              </article>
              </Tilt>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
