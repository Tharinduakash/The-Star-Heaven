import type { ReactNode } from "react";
import type { SiteContent } from "@/content/schema";
import { BookingProvider } from "./BookingContext";
import { ContentProvider } from "./ContentContext";
import { FloatingActions } from "./FloatingActions";
import { MotionProvider } from "./MotionProvider";
import { Navbar } from "./Navbar";
import { Starfield } from "./Starfield";
import { Footer } from "./sections/Footer";

/** Everything around the sections: content, starfield, navigation and footer. */
export function SiteShell({ content, children }: { content: SiteContent; children: ReactNode }) {
  return (
    <ContentProvider content={content}>
      <MotionProvider>
        <BookingProvider>
          <a href="#main" className="sr-only z-[100] rounded-full bg-void px-5 py-3 text-starlight focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
            Skip to content
          </a>
          <Starfield />
          <Navbar />
          <main id="main" className="relative z-10">{children}</main>
          <div className="relative z-10">
            <Footer />
          </div>
          <FloatingActions />
        </BookingProvider>
      </MotionProvider>
    </ContentProvider>
  );
}
