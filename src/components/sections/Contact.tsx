"use client";

import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import type { ReactNode } from "react";
import { isRealLink, openStatus, openingHoursList, whatsappLink } from "@/lib/booking";
import { useContent } from "../ContentContext";
import { FacebookIcon, InstagramIcon } from "../icons";
import { useNow } from "../useNow";
import { Placeholder, Reveal, Title, buttonClasses, cn } from "../ui";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Reveal move="right" className="grid gap-1 border-b border-starlight/12 py-5 sm:grid-cols-[8rem_1fr] sm:items-baseline sm:gap-6">
      <dt className="text-sm text-haze">{label}</dt>
      <dd className="text-lg leading-snug break-words text-starlight">{children}</dd>
    </Reveal>
  );
}

const link = "underline decoration-starlight/20 underline-offset-[6px] transition hover:text-gold hover:decoration-gold";

export function Contact() {
  const { settings: site, sections, about } = useContent();
  const { contact, social } = site;
  const h = sections.contact;
  const photo = about.images[0];
  const now = useNow();
  const status = now && openStatus(site, now);
  const socials = [
    { name: "Instagram", url: social.instagram, Icon: InstagramIcon },
    { name: "Facebook", url: social.facebook, Icon: FacebookIcon },
  ].filter((s) => isRealLink(s.url));

  return (
    <section id="contact" className="relative overflow-x-clip bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-14 sm:py-32 lg:py-36">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* The real map once its link is added in the admin panel, the salon photo until then. */}
          <Reveal move="doorLeft" className="relative min-h-[22rem] overflow-hidden rounded-lg bg-cosmos max-lg:aspect-[4/3] max-lg:w-full lg:col-span-7 lg:min-h-[38rem]">
            {contact.mapEmbedUrl ? (
              <iframe src={contact.mapEmbedUrl} title={`Map showing ${site.brand.name}`} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              photo?.src && <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 56vw" className="object-cover" />
            )}
          </Reveal>

          <div className="flex flex-col justify-center lg:col-span-5">
            <Title eyebrow={h.eyebrow} h={h} intro={h.intro} />
            <p className="mt-6 flex min-h-6 items-center gap-3 text-base text-lilac">
              {status && (
                <>
                  <span className={cn("h-2 w-2 rounded-full", status.open ? "bg-gold" : "border border-haze")} aria-hidden />
                  {status.open ? "Open now" : "Closed now"} · {status.label}
                </>
              )}
            </p>

            <dl className="mt-8 border-t border-starlight/12">
              {contact.address && (
                <Row label="Address">
                  {contact.address}
                  {isRealLink(contact.mapLink) && (
                    <a href={contact.mapLink} target="_blank" rel="noopener noreferrer" className="mt-2 flex w-fit items-center gap-1.5 text-base text-gold-light transition hover:text-gold">
                      Get directions <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </a>
                  )}
                </Row>
              )}
              {contact.phone && <Row label="Phone"><a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={link}>{contact.phone}</a></Row>}
              {contact.email && <Row label="Email"><a href={`mailto:${contact.email}`} className={link}>{contact.email}</a></Row>}
              {socials.length > 0 && (
                <Row label="Follow">
                  <span className="flex flex-wrap gap-x-6 gap-y-2">
                    {socials.map(({ name, url, Icon }) => (
                      <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 transition hover:text-gold"><Icon className="h-4 w-4" /> {name}</a>
                    ))}
                  </span>
                </Row>
              )}
            </dl>

            <a href={whatsappLink(site, `Hello ${site.brand.name}! I'd like to get in touch.`)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ size: "lg", className: "mt-9 self-start" })}>
              <MessageCircle className="h-4 w-4" /> Message on WhatsApp
            </a>
            <Placeholder className="mt-5 self-start">Contact details to be confirmed</Placeholder>
          </div>
        </div>

        {/* The week at a glance */}
        <Reveal move="flip" className="mt-10 sm:mt-16 lg:mt-20">
          <h3 className="font-serif text-3xl text-starlight">Opening hours</h3>
          <dl className="mt-6 grid border-t border-starlight/12 lg:grid-cols-7">
            {openingHoursList(site).map((d) => {
              const today = status?.today === d.index;
              return (
                <div key={d.day} className={cn("-mt-px flex items-baseline justify-between gap-4 border-t py-4 max-lg:border-t-starlight/12 lg:block lg:pt-5 lg:pr-3", today ? "border-gold max-lg:border-t-gold" : "border-transparent")}>
                  <dt className={cn("text-base", today ? "text-gold-light" : "text-lilac")}>
                    {d.day}
                    {today && <span className="sr-only"> (today)</span>}
                  </dt>
                  <dd className={cn("text-sm lg:mt-2", d.hours === "Closed" ? "text-haze" : "text-starlight")}>{d.hours}</dd>
                </div>
              );
            })}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
