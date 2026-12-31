"use client";

import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { useContent } from "../ContentContext";
import { openingHoursList, whatsappLink } from "@/lib/booking";
import { InstagramIcon, FacebookIcon } from "../icons";
import { ClipReveal, HeadingText, Placeholder, Reveal, SectionHeading, buttonClasses } from "../ui";

export function Contact() {
  const { settings: site, sections, about } = useContent();
  const { contact } = site;
  const hours = openingHoursList(site);
  const h = sections.contact;
  const photo = about.images[0];

  return (
    <section id="contact" className="relative bg-gradient-to-b from-transparent via-cosmos/50 to-transparent py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow={h.eyebrow}
            title={<HeadingText h={h} />}
            intro={h.intro || undefined}
          />
          <Reveal delay={0.2} className="lg:pb-3">
            <Placeholder>Contact details to be confirmed</Placeholder>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <ClipReveal className="overflow-hidden rounded-[2rem] lg:col-span-5">
            <div className="relative h-full min-h-[22rem]">
            {photo?.src && <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 text-starlight sm:p-9">
              <p className="eyebrow text-gold-light">{site.brand.tagline}</p>
              <p className="mt-2 font-serif text-4xl">{site.brand.name}</p>
            </div>
            </div>
          </ClipReveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            <Reveal className="glass spotlight rounded-[2rem] p-7 sm:p-8">
              <h3 className="eyebrow flex items-center gap-2 text-gold">
                <MapPin className="h-4 w-4" /> Address
              </h3>
              <p className="mt-4 font-serif text-2xl leading-snug text-starlight">{contact.address}</p>
              <a href={contact.mapLink} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-starlight uppercase underline-offset-4 hover:underline">
                <Navigation className="h-3.5 w-3.5" /> Get directions
              </a>
            </Reveal>

            <Reveal delay={0.08} className="glass spotlight rounded-[2rem] p-7 sm:p-8">
              <h3 className="eyebrow flex items-center gap-2 text-gold">
                <Phone className="h-4 w-4" /> Get in touch
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-starlight">
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-haze" />
                  {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-gold">{contact.phone}</a> : <span className="text-haze italic">Phone number — to be added</span>}
                </li>
                <li className="flex items-center gap-3">
                  <MessageCircle className="h-4 w-4 text-haze" />
                  <a href={whatsappLink(site, `Hello ${site.brand.name}!`)} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                    {contact.whatsapp ? `WhatsApp +${contact.whatsapp}` : "Chat on WhatsApp"}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-haze" />
                  {contact.email ? <a href={`mailto:${contact.email}`} className="hover:text-gold">{contact.email}</a> : <span className="text-haze italic">Email — to be added</span>}
                </li>
              </ul>
              <div className="mt-6 flex gap-3">
                <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/15 text-starlight transition hover:bg-gold hover:text-void">
                  <InstagramIcon className="h-4 w-4" />
                </a>
                <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/15 text-starlight transition hover:bg-gold hover:text-void">
                  <FacebookIcon className="h-4 w-4" />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="glass spotlight rounded-[2rem] p-7 sm:p-8">
              <h3 className="eyebrow flex items-center gap-2 text-gold">
                <Clock className="h-4 w-4" /> Opening hours
              </h3>
              <dl className="mt-4 space-y-2 text-sm">
                {hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-4 border-b border-dashed border-starlight/10 pb-2 last:border-0">
                    <dt className="text-lilac">{h.day}</dt>
                    <dd className={h.hours === "Closed" ? "text-haze italic" : "text-starlight"}>{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={0.16} className="relative min-h-[16rem] overflow-hidden rounded-[2rem] border border-starlight/10 bg-cosmos">
              {contact.mapEmbedUrl ? (
                <iframe src={contact.mapEmbedUrl} title={`Map showing ${site.brand.name}`} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-7 text-center">
                  <svg className="absolute inset-0 h-full w-full text-starlight/[0.07]" aria-hidden>
                    <defs>
                      <pattern id="map-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                        <path d="M28 0H0V28" fill="none" stroke="currentColor" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#map-grid)" />
                    <path d="M-10 160 C 80 120, 140 210, 240 150 S 420 90, 520 140" fill="none" stroke="currentColor" strokeWidth="10" />
                    <path d="M120 -10 C 140 80, 90 160, 160 300" fill="none" stroke="currentColor" strokeWidth="6" />
                  </svg>
                  <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gold text-void shadow-[0_0_30px_rgb(220_183_111/0.6)]">
                    <MapPin className="h-6 w-6" />
                  </span>
                  <p className="relative mt-4 font-serif text-xl text-starlight">Google Map</p>
                  <p className="relative mt-1 max-w-[14rem] text-xs text-lilac">The live map appears here once the salon address is confirmed.</p>
                </div>
              )}
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-10 flex justify-center">
          <a href={whatsappLink(site, `Hello ${site.brand.name}! I'd like to get in touch.`)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ size: "lg" })}>
            <MessageCircle className="h-4 w-4" /> Contact Us on WhatsApp
          </a>
        </Reveal>
      </div>
    </section>
  );
}
