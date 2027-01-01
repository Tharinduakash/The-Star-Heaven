"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { navLabel, navLinks } from "@/config/site";
import { useContent } from "../ContentContext";
import { isRealLink, whatsappLink } from "@/lib/booking";
import { scrollToId, useBooking } from "../BookingContext";
import { FacebookIcon, InstagramIcon } from "../icons";
import { Logo } from "../Navbar";
import { Button, HeadingText, Reveal, cn } from "../ui";

export function Footer() {
  const { openBooking } = useBooking();
  const { settings: site, sections, stylists } = useContent();
  const h = sections.footer;

  return (
    <footer className="grain relative overflow-hidden bg-[linear-gradient(to_bottom,transparent,rgb(5_4_14/0.9)_12rem)] text-starlight">
      <div className="nebula-cloud pointer-events-none absolute -top-20 left-1/3 h-[34rem] w-[44rem] animate-drift opacity-50" aria-hidden />
      {/* Final CTA */}
      <div className={cn("relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12", h.image ? "pt-14 sm:pt-32 lg:gap-6 lg:pt-16" : "py-14 sm:py-32")}>
        <div className={cn("relative z-10", h.image ? "lg:col-span-7 lg:py-24" : "lg:col-span-8")}>
          <Reveal move="left">
            <p className="eyebrow text-gold-light">{h.eyebrow}</p>
          </Reveal>
          <Reveal move="flip" delay={0.1} className="origin-bottom-left">
            <h2 className="display mt-6 text-[2.9rem] sm:text-7xl lg:text-[6.2rem]">
              <HeadingText h={h} />
            </h2>
          </Reveal>
          {h.intro && (
            <Reveal move="right" delay={0.15}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-starlight/70 sm:text-lg">{h.intro}</p>
            </Reveal>
          )}
          <Reveal move="zoom" delay={0.2} className="mt-10 flex flex-col gap-3 min-[430px]:flex-row">
            <Button variant="light" size="lg" onClick={() => openBooking()}>
              Book Appointment <ArrowUpRight className="h-4 w-4" />
            </Button>
            <a href={whatsappLink(site, `Hello ${site.brand.name}!`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-center rounded-full border border-starlight/25 px-8 text-[0.72rem] font-medium tracking-[0.14em] uppercase transition hover:border-starlight hover:bg-gold hover:text-void">
              Chat on WhatsApp
            </a>
          </Reveal>
        </div>
        {h.image ? (
          // Stands on the footer line; the hair fades out at the bottom and right instead of ending in a hard edge.
          <Reveal move="right" delay={0.15} className="relative origin-bottom mx-auto w-full max-w-[21rem] self-end sm:max-w-[24rem] lg:col-span-5 lg:max-w-[27rem]">
            <div className="nebula-cloud absolute inset-x-[-25%] top-[8%] bottom-[10%] opacity-70" aria-hidden />
            <div className="relative aspect-[236/432] [mask-image:linear-gradient(to_bottom,#000_68%,transparent),linear-gradient(to_left,transparent,#000_12%)] [mask-composite:intersect]">
              <Image src={h.image} alt={h.imageAlt} fill sizes="(max-width: 640px) 336px, 432px" className="object-contain object-bottom" />
            </div>
          </Reveal>
        ) : <Reveal move="spin" delay={0.2} className="order-first mx-auto w-full max-w-[15rem] lg:order-none lg:col-span-4 lg:max-w-none">
          <div className="relative ml-auto w-full max-w-sm">
            <div className="nebula-cloud absolute inset-[10%] animate-drift opacity-80" aria-hidden />
            {site.brand.logo && <Image
              src={site.brand.logo}
              alt={`${site.brand.name} logo`}
              width={720}
              height={677}
              unoptimized
              className="relative h-auto w-full drop-shadow-[0_0_40px_rgb(220_183_111/0.35)] transition-transform duration-1000 ease-luxe hover:scale-[1.03]"
            />}
          </div>
        </Reveal>}
      </div>

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-t border-starlight/10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <Reveal move="left" enter={0.94} className="lg:col-span-5">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-starlight/60">{site.brand.description}</p>
            <div className="mt-6 flex gap-3">
              {isRealLink(site.social.instagram) && <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20 transition hover:bg-gold hover:text-void">
                <InstagramIcon className="h-4 w-4" />
              </a>}
              {isRealLink(site.social.facebook) && <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20 transition hover:bg-gold hover:text-void">
                <FacebookIcon className="h-4 w-4" />
              </a>}
            </div>
          </Reveal>

          <Reveal enter={0.94} className="lg:col-span-3">
          <nav aria-label="Footer">
            <p className="eyebrow text-gold-light">Explore</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-starlight/70 sm:grid-cols-1">
              {navLinks.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToId(l.id);
                    }}
                    className="transition hover:text-starlight"
                  >
                    {navLabel(l, stylists.length)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          </Reveal>

          <Reveal move="right" enter={0.94} className="sm:col-span-2 lg:col-span-4">
            <p className="eyebrow text-gold-light">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-starlight/70">
              <li>{site.contact.address}</li>
              {site.contact.phone && <li>{site.contact.phone}</li>}
              <li>
                <a href={whatsappLink(site, `Hello ${site.brand.name}!`)} target="_blank" rel="noopener noreferrer" className="transition hover:text-starlight">
                  WhatsApp us
                </a>
              </li>
              {site.contact.email && <li>{site.contact.email}</li>}
            </ul>
          </Reveal>
        </div>

        <div className="flex flex-col gap-3 border-t border-starlight/10 py-8 text-xs text-starlight/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.copyrightYear} {site.brand.name}. All rights reserved.
          </p>
          <p className="font-serif text-sm italic">Your sanctuary To shine &amp; unwind</p>
        </div>
      </div>
    </footer>
  );
}
