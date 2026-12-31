import { ContentProvider } from "@/components/ContentContext";
import { MotionProvider } from "@/components/MotionProvider";
import { BookingProvider } from "@/components/BookingContext";
import { FloatingActions } from "@/components/FloatingActions";
import { Navbar } from "@/components/Navbar";
import { PointerEffects, Starfield } from "@/components/Starfield";
import { Booking } from "@/components/sections/Booking";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Gallery } from "@/components/sections/Gallery";
import { Hero, Marquee } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { Packages } from "@/components/sections/Packages";
import { Services } from "@/components/sections/Services";
import { Stylists } from "@/components/sections/Stylists";
import { Testimonials } from "@/components/sections/Testimonials";
import { Transformations } from "@/components/sections/Transformations";
import { getSiteContent } from "@/lib/server/content";

export default async function Home() {
  const content = await getSiteContent();
  return (
    <ContentProvider content={content}>
    <MotionProvider>
      <BookingProvider>
        <a href="#main" className="sr-only z-[100] rounded-full bg-void px-5 py-3 text-starlight focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
          Skip to content
        </a>
        <Starfield />
        <PointerEffects />
        <Navbar />
        <main id="main" className="relative z-10">
          <Hero />
          <Marquee />
          <Intro />
          <Services />
          <Gallery />
          <Stylists />
          <Transformations />
          <Packages />
          <Testimonials />
          <Booking />
          <Faq />
          <Contact />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
        <FloatingActions />
      </BookingProvider>
    </MotionProvider>
    </ContentProvider>
  );
}
