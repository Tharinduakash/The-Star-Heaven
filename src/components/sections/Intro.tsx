"use client";

import Image from "next/image";
import { useContent } from "../ContentContext";
import { ClipReveal, Depth, Placeholder, Reveal, Title, cn, usePointer } from "../ui";

/** The people arrive from different sides, back to front. */
const arrivals = { 1: ["zoom"], 2: ["left", "right"], 3: ["left", "zoom", "right"] } as const;

type Photo = { src: string; alt: string };

/** Where each person stands, from back to front. Everyone overlaps the right side of the person behind, so all faces stay clear. */
const standing: Record<number, { box: string; people: string[] }> = {
  1: { box: "max-w-[28rem] aspect-[6/11]", people: ["left-0 h-full w-full"] },
  2: { box: "max-w-[40rem] aspect-[7/8]", people: ["left-0 h-[94%] w-[60%]", "right-0 h-full w-[64%]"] },
  3: { box: "max-w-[46rem] aspect-[8/7]", people: ["left-0 h-[93%] w-[49%]", "left-[25.5%] h-[96%] w-[49%]", "right-0 h-full w-[49%]"] },
};

/** People cut out of their background, standing together in front of a soft glow. They fade out at the bottom. */
function Cutouts({ people }: { people: Photo[] }) {
  const { box, people: places } = standing[people.length];
  const arrive = arrivals[people.length as 1 | 2 | 3];
  const pointer = usePointer();
  return (
    <div {...pointer.handlers} className={cn("relative mx-auto w-full self-center max-sm:-mx-4 max-sm:w-auto", people.length > 2 ? "lg:col-span-7" : "lg:col-span-6")}>
      <div className="nebula-cloud absolute inset-x-[-12%] top-[6%] bottom-[4%] opacity-70" aria-hidden />
      <div className={cn("relative mx-auto [mask-image:linear-gradient(to_bottom,#000_76%,transparent)]", box)}>
        {people.map((p, i) => (
          <Reveal
            key={p.src}
            delay={i * 0.12}
            move={arrive[i]}
            className={cn(
              "absolute bottom-0 origin-bottom",
              places[i],
              i < people.length - 1 ? "[mask-image:linear-gradient(to_left,transparent,#000_22%)]" : "[mask-image:linear-gradient(to_left,transparent,#000_5%)]",
            )}
          >
            <Depth pointer={pointer} depth={(i + 1) * 9} className="absolute inset-0">
              <Image src={p.src} alt={p.alt} fill sizes="(max-width: 1024px) 60vw, 400px" className="object-contain object-bottom" />
            </Depth>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function Intro() {
  const { about, settings } = useContent();
  // The first photo (the salon itself) is shown in "Visit the salon".
  const photos = about.images.filter((p) => p.src);
  const story = photos.length > 2 ? photos.slice(1) : photos;
  const [main, second] = story;
  const trio = about.cutouts && story.length > 2;

  return (
    <section id="about" className="relative overflow-x-clip pt-14 pb-14 sm:pt-16 sm:pb-32 lg:pt-12 lg:pb-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 sm:gap-14 lg:grid-cols-12 lg:gap-10">
          <div className={cn("flex flex-col justify-center", trio ? "lg:col-span-5" : "lg:col-span-6 lg:pr-8")}>
            <Title eyebrow={about.eyebrow} h={{ title: about.title, accent: about.accent, titleEnd: "" }} />
            <Reveal move="left" delay={0.1}>
              <p className="mt-8 max-w-xl text-lg leading-relaxed whitespace-pre-line text-lilac">{about.story}</p>
            </Reveal>
            {about.quote && (
              <Reveal move="crossLeft" delay={0.15}>
                <p className="mt-10 max-w-md font-serif text-2xl leading-snug text-gold-light italic sm:text-3xl">“{about.quote}”</p>
              </Reveal>
            )}
          </div>

          {about.cutouts && main ? (
            <Cutouts people={story.slice(0, 3)} />
          ) : (
            <div className="grid grid-cols-12 items-end gap-3 sm:gap-5 lg:col-span-6">
              {main && (
                <ClipReveal className={second ? "col-span-7" : "col-span-12"}>
                  <div className="relative aspect-[3/4.4] overflow-hidden rounded-lg bg-cosmos">
                    <Image src={main.src} alt={main.alt} fill sizes="(max-width: 1024px) 58vw, 30vw" className="object-cover" />
                  </div>
                </ClipReveal>
              )}
              {second && (
                <ClipReveal delay={0.15} className="col-span-5">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-cosmos">
                    <Image src={second.src} alt={second.alt} fill sizes="(max-width: 1024px) 40vw, 21vw" className="object-cover" />
                  </div>
                </ClipReveal>
              )}
            </div>
          )}
        </div>

        {about.pillars.length > 0 && (
          <ul className="mt-8 grid gap-7 border-t border-starlight/10 pt-8 sm:mt-20 sm:gap-10 sm:pt-10 sm:auto-cols-fr sm:grid-flow-col lg:mt-28 lg:gap-14">
            {about.pillars.map((p, i) => (
              <Reveal as="li" key={i} move="flip" delay={0.12 * i}>
                <h3 className="font-serif text-2xl text-starlight sm:text-3xl">{p.title}</h3>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-haze">{p.text}</p>
              </Reveal>
            ))}
          </ul>
        )}

        {settings.stats.length > 0 && (
          <div className="mt-10 border-t sm:mt-16 border-starlight/10 pt-8 lg:mt-20">
            <dl className="flex flex-wrap gap-x-14 gap-y-5">
              {settings.stats.map((s, i) => (
                <Reveal key={i} move="zoom" delay={0.1 * i} className="flex flex-row-reverse items-baseline gap-3">
                  <dt className="text-base text-haze">{s.label}</dt>
                  <dd className="font-serif text-4xl text-gold-light tabular-nums">
                    {s.value.toLocaleString("en-US")}
                    {s.suffix}
                  </dd>
                </Reveal>
              ))}
            </dl>
            <Placeholder className="mt-5">Sample figures</Placeholder>
          </div>
        )}
      </div>
    </section>
  );
}
