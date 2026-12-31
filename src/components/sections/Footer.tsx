"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { navLinks } from "@/config/site";
import { useContent } from "../ContentContext";
import { whatsappLink } from "@/lib/booking";
import { scrollToId, useBooking } from "../BookingContext";
import { FacebookIcon, InstagramIcon } from "../icons";
import { Logo } from "../Navbar";
import { Button, HeadingText, Reveal } from "../ui";

export function Footer() {
  const { openBooking } = useBooking();
  const { settings: site, sections } = useContent();
  const h = sections.footer;

  return (
    <footer className="grain relative overflow-hidden bg-[linear-gradient(to_bottom,transparent,rgb(5_4_14/0.9)_12rem)] text-starlight">
      <div className="nebula-cloud pointer-events-none absolute -top-20 left-1/3 h-[34rem] w-[44rem] animate-drift opacity-50" aria-hidden />
      {/* Final CTA */}
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-8">
          <Reveal>
            <p className="eyebrow text-gold-light">{h.eyebrow}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="display mt-6 text-[2.9rem] sm:text-7xl lg:text-[6.2rem]">
              <HeadingText h={h} />
            </h2>
          </Reveal>
          {h.intro && (
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-starlight/70 sm:text-lg">{h.intro}</p>
            </Reveal>
          )}
          <Reveal delay={0.2} className="mt-10 flex flex-col gap-3 min-[430px]:flex-row">
            <Button variant="light" size="lg" onClick={() => openBooking()}>
              Book Appointment <ArrowUpRight className="h-4 w-4" />
            </Button>
            <a href={whatsappLink(site, `Hello ${site.brand.name}!`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-center rounded-full border border-starlight/25 px-8 text-[0.72rem] font-medium tracking-[0.14em] uppercase transition hover:border-starlight hover:bg-gold hover:text-void">
              Chat on WhatsApp
            </a>
          </Reveal>
        </div>
        <Reveal delay={0.2} className="order-first mx-auto w-full max-w-[15rem] lg:order-none lg:col-span-4 lg:max-w-none">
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
        </Reveal>
      </div>

      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 border-t border-starlight/10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-starlight/60">{site.brand.description}</p>
            <div className="mt-6 flex gap-3">
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20 transition hover:bg-gold hover:text-void">
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-starlight/20 transition hover:bg-gold hover:text-void">
                <FacebookIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <nav className="lg:col-span-3" aria-label="Footer">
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
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sm:col-span-2 lg:col-span-4">
            <p className="eyebrow text-gold-light">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-starlight/70">
              <li>{site.contact.address}</li>
              <li>{site.contact.phone || "Phone — to be added"}</li>
              <li>
                <a href={whatsappLink(site, `Hello ${site.brand.name}!`)} target="_blank" rel="noopener noreferrer" className="transition hover:text-starlight">
                  WhatsApp us
                </a>
              </li>
              <li>{site.contact.email || "Email — to be added"}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-starlight/10 py-8 text-xs text-starlight/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.copyrightYear} {site.brand.name}. All rights reserved.
          </p>
          <p className="font-serif text-sm italic">Your sanctuary to shine &amp; unwind</p>
        </div>
      </div>
    </footer>
  );
}
