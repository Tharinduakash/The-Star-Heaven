"use client";

import { useSyncExternalStore } from "react";

/* "Now" is only known in the browser: read it after hydration, never during prerender. */
let cached: Date | null = null;
export const useNow = () =>
  useSyncExternalStore(
    () => () => {},
    () => (cached ??= new Date()),
    () => null,
  );
