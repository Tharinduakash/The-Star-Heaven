"use client";

import { createContext, use, type ReactNode } from "react";
import type { SiteContent } from "@/content/schema";

/**
 * The website's content (from the admin panel), loaded once on the server
 * and shared with every section. It holds only public content — never
 * bookings or anything else from the admin side.
 */
const ContentContext = createContext<SiteContent | null>(null);

export function ContentProvider({ content, children }: { content: SiteContent; children: ReactNode }) {
  return <ContentContext value={content}>{children}</ContentContext>;
}

export function useContent(): SiteContent {
  const c = use(ContentContext);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}

export const useSettings = () => useContent().settings;
