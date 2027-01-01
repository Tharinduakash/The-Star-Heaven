"use client";

import Image from "next/image";
import { useContent } from "../ContentContext";
import { useBooking } from "../BookingContext";
import { Button, ClipReveal, PhotoVeil, Placeholder, Reveal, Tilt, Title, cn, photoHover } from "../ui";

/** One person: a full introduction. Two or more (added in the admin panel): a team grid. */
export function Stylists() {
  const { stylists } = useContent();
  if (!stylists.length) return null;
  return stylists.length === 1 ? <Owner /> : <Team />;
}

function Owner() {
  const { openBooking } = useBooking();
  const { stylists: [s], sections } = useContent();
  const h = sections.experts;
  return (
    <section id="experts" className="relative overflow-x-clip py-14 sm:py-32 lg:py-36">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <div className="lg:col-span-6">
          <ClipReveal>
            <Tilt max={5}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cosmos">
                {s.image && <Image src={s.image} alt={s.alt} fill sizes="(max-width: 1024px) 100vw, 46vw" className="object-cover" />}
              </div>
            </Tilt>
          </ClipReveal>
          <Placeholder className="mt-4">Sample photo - replace with the owner&apos;s photo</Placeholder>
        </div>
        <div className="lg:col-span-6">
          <Title eyebrow={h.eyebrow} h={h} intro={h.intro} />
          <Reveal move="crossRight" delay={0.1} className="mt-10 border-t border-starlight/12 pt-8">
            {s.name && <h3 className="font-serif text-3xl text-starlight">{s.name}</h3>}
            <p className={cn("text-gold-light", s.name ? "mt-1 text-base" : "font-serif text-3xl")}>{s.role}</p>
            {s.bio && <p className="mt-5 max-w-lg text-base leading-relaxed text-lilac">{s.bio}</p>}
            {(s.specialization || s.experience) && <p className="mt-4 text-sm text-haze">{[s.specialization, s.experience].filter(Boolean).join(" · ")}</p>}
            <Button size="lg" className="mt-9" onClick={() => openBooking()}>Book your visit</Button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Team() {
  const { openBooking } = useBooking();
  const { stylists, sections } = useContent();
  const h = sections.experts;
  return (
    <section id="experts" className="relative overflow-x-clip py-14 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Title eyebrow={h.eyebrow} h={h} intro={h.intro} />
        <ul className={cn("mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2", stylists.length === 2 ? "lg:max-w-4xl" : stylists.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
          {stylists.map((s, i) => (
            <Reveal as="li" key={s.id} move={i % 2 ? "doorRight" : "doorLeft"} delay={(i % 4) * 0.08}>
              <button type="button" onClick={() => openBooking({ stylistId: s.id })} className="group block w-full text-left">
                <span className="relative block aspect-[3/4] overflow-hidden rounded-lg bg-cosmos">
                  {s.image && <Image src={s.image} alt={s.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 30vw" className={photoHover} />}
                  <PhotoVeil caption={false} />
                  <span className="absolute inset-0 flex items-center justify-center font-serif text-2xl text-starlight opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">Book a visit</span>
                </span>
                <span className="mt-5 block font-serif text-2xl text-starlight">{s.name || s.role}</span>
                {s.name && <span className="mt-1 block text-sm text-gold-light">{s.role}</span>}
              </button>
              <p className="mt-3 text-base leading-relaxed text-haze">{s.bio}</p>
              <p className="mt-3 text-sm text-lilac">{[s.specialization, s.experience].filter(Boolean).join(" · ")}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
