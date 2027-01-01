import { SiteShell } from "@/components/SiteShell";
import { Booking } from "@/components/sections/Booking";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { Gallery } from "@/components/sections/Gallery";
import { Hero, Marquee } from "@/components/sections/Hero";
import { Intro } from "@/components/sections/Intro";
import { Packages } from "@/components/sections/Packages";
import { Services } from "@/components/sections/Services";
import { Stylists } from "@/components/sections/Stylists";
import { Testimonials } from "@/components/sections/Testimonials";
import { Transformations } from "@/components/sections/Transformations";
import { getSiteContent } from "@/lib/server/content";
import { getApprovedReviews } from "@/lib/server/reviews";

export default async function Home() {
  const [content, clientReviews] = await Promise.all([getSiteContent(), getApprovedReviews()]);
  return (
    <SiteShell content={content}>
      <Hero />
      <Marquee />
      <Intro />
      <Services />
      <Gallery />
      <Transformations clientReviews={clientReviews} />
      <Stylists />
      <Packages />
      <Testimonials clientReviews={clientReviews} />
      <Booking />
      <Faq />
      <Contact />
    </SiteShell>
  );
}
