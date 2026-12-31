"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { whatsappLink } from "@/lib/booking";
import { useContent } from "../ContentContext";
import { HeadingText, Placeholder, Reveal, SectionHeading, buttonClasses, cn, luxeEase } from "../ui";

export function Faq() {
  const { faqs, sections, settings: site } = useContent();
  const h = sections.faq;
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();

  return (
    <section id="faq" className="relative py-24 sm:py-32 lg:py-40">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow={h.eyebrow}
              title={<HeadingText h={h} />}
              intro={h.intro}
            />
            <Reveal delay={0.25} className="mt-8 flex flex-wrap items-center gap-4">
              <a href={whatsappLink(site, `Hello ${site.brand.name}! I have a question.`)} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline" })}>
                Ask on WhatsApp
              </a>
              <Placeholder>Policies to be confirmed</Placeholder>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ul className="border-t border-starlight/10">
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <Reveal as="li" key={i} delay={i * 0.05} className="border-b border-starlight/10">
                  <h3>
                    <button
                      type="button"
                      id={`${uid}-q${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`${uid}-a${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="group flex w-full items-center justify-between gap-6 py-6 text-left sm:py-7"
                    >
                      <span className="flex items-baseline gap-5">
                        <span className={cn("font-serif text-sm italic transition-colors", isOpen ? "text-gold" : "text-haze/70")}>0{i + 1}</span>
                        <span className={cn("font-serif text-2xl leading-snug transition-colors sm:text-[1.75rem]", isOpen ? "text-starlight" : "text-lilac group-hover:text-starlight")}>{f.q}</span>
                      </span>
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-luxe",
                          isOpen ? "rotate-45 border-gold bg-gold text-void" : "border-starlight/20 text-starlight group-hover:border-gold",
                        )}
                        aria-hidden
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${uid}-a${i}`}
                        role="region"
                        aria-labelledby={`${uid}-q${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: luxeEase }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-xl pb-7 pl-9 text-base leading-relaxed text-lilac">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
