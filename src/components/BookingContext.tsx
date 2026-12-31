"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Preselect = { serviceId?: string; stylistId?: string; note?: string };

type BookingCtx = {
  preselect: Preselect & { nonce: number };
  /** Preselect options and scroll to the booking section. */
  openBooking: (p?: Preselect) => void;
};

const Ctx = createContext<BookingCtx | null>(null);

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [preselect, setPreselect] = useState<Preselect & { nonce: number }>({ nonce: 0 });

  const openBooking = useCallback((p: Preselect = {}) => {
    setPreselect((prev) => ({ ...p, nonce: prev.nonce + 1 }));
    scrollToId("booking");
  }, []);

  const value = useMemo(() => ({ preselect, openBooking }), [preselect, openBooking]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBooking() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>");
  return ctx;
}
