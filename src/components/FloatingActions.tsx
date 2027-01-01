"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useSettings } from "./ContentContext";
import { whatsappLink } from "@/lib/booking";
import { scrollToId, useBooking } from "./BookingContext";
import { WhatsAppIcon } from "./icons";
import { luxeEase } from "./ui";

export function FloatingActions() {
  const { openBooking } = useBooking();
  const site = useSettings();
  const [scrolled, setScrolled] = useState(false);
  const [bookingVisible, setBookingVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    const first = requestAnimationFrame(onScroll); // the page may open part-way down
    const el = document.getElementById("booking");
    const io = el ? new IntersectionObserver(([e]) => setBookingVisible(e.isIntersecting), { threshold: 0.1 }) : null;
    if (el) io?.observe(el);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  const whatsapp = whatsappLink(site, `Hello ${site.brand.name}! I'd like to book an appointment.`);
  const showBar = scrolled && !bookingVisible;

  return (
    <>
      {/* Larger screens: floating buttons, once the opening section (which has its own WhatsApp link) is passed.
          Phones use the bar below, so nothing covers the text. */}
      <AnimatePresence>
        {scrolled && (
          <motion.div
            className="fixed right-6 bottom-6 z-40 hidden flex-col items-end gap-3 sm:flex"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.4, ease: luxeEase }}
          >
            <button
              type="button"
              onClick={() => scrollToId("home")}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-starlight/10 bg-space/90 text-starlight shadow-lg shadow-black/10 backdrop-blur transition hover:bg-gold hover:text-void"
              aria-label="Back to top"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-105"
              aria-label="Chat with us on WhatsApp"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-20 motion-reduce:hidden" aria-hidden />
              <WhatsAppIcon className="relative h-7 w-7" />
              <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-void px-4 py-2 text-xs whitespace-nowrap text-starlight opacity-0 transition group-hover:opacity-100 sm:block">
                Chat with us
              </span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phones: booking and WhatsApp in one bar */}
      <AnimatePresence>
        {showBar && (
          <motion.div
            className="fixed inset-x-0 bottom-0 z-40 flex gap-3 border-t border-starlight/10 bg-space/85 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.5, ease: luxeEase }}
          >
            <button
              type="button"
              onClick={() => openBooking()}
              className="flex h-12 flex-1 items-center justify-center rounded-full bg-gold text-[0.7rem] font-medium tracking-[0.16em] text-void uppercase"
            >
              Book Appointment
            </button>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
              <WhatsAppIcon className="h-6 w-6" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
