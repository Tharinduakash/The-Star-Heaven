/**
 * Default content for every section. The site shows these until the owner
 * saves their own version of a section in the admin panel; `npm run db:seed`
 * copies them into the database as a starting point.
 */
import { defaultSettings } from "@/config/site";
import {
  faqs,
  gallery,
  galleryFilters,
  packages,
  services,
  stylists,
  testimonials,
  transformations,
  unsplash,
} from "@/data/content";
import type { SiteContent } from "./schema";

export const defaultContent: SiteContent = {
  settings: defaultSettings,

  hero: {
    lines: [
      { text: "Your Sanctuary", style: "plain" },
      { text: "to Shine", style: "gold" },
      { text: "& Unwind.", style: "soft" },
    ],
    subtitle:
      "Cuts, colour, straightening and restorative keratin, Botox & protein treatments — for women and men, in a calm space under the stars.",
    primaryButton: "Book Your Appointment",
    secondaryButton: "Explore Services",
    image: unsplash("1500917293891-ef795e70e1f6", 2000),
    imageAlt: "Model with long, glossy honey-blonde waves against a blush backdrop",
    insetImage: unsplash("1522337360788-8b13dee7a37e", 600),
    insetAlt: "Long caramel balayage seen from behind",
    avatars: [
      unsplash("1438761681033-6461ffad8d80", 200),
      unsplash("1519699047748-de8e457a634e", 200),
      unsplash("1509967419530-da38b4704bc6", 200),
    ],
    noteTitle: "Unisex salon",
    noteText: "cut, colour & care for everyone",
    badgeText: "Shine · Unwind · Cut · Colour ·",
    captionLeft: "Your sanctuary to shine",
    captionRight: "& unwind",
    sideText: "Cut · Colour · Keratin · Scalp care",
    marquee: [
      "Hair Cut & Setting",
      "Hair Colour",
      "Hair Straightening",
      "Keratin Treatment",
      "Hair Botox",
      "Protein Treatment",
      "Hair & Scalp Care",
      "Unisex Salon",
    ],
  },

  about: {
    eyebrow: "Our Story",
    title: "Where Beauty",
    accent: "Meets Artistry.",
    story:
      "The Star Heaven is a unisex salon built on a simple belief: everyone deserves a place to shine and unwind. Great hair should feel as good as it looks. Our stylists blend editorial technique with genuine care, crafting cuts and colour that suit your features, your texture and the way you live.",
    quote: "Beauty begins the moment you decide to be yourself.",
    pillars: [
      { title: "Consultation first", text: "Every visit starts with listening — your hair history, lifestyle and the feeling you want to leave with." },
      { title: "Hair health always", text: "Bond-protecting colour, gentle techniques and treatments chosen to keep hair strong and luminous." },
      { title: "Quietly luxurious", text: "A calm, considered space where time slows down and every detail is designed for your comfort." },
    ],
    images: [
      { src: unsplash("1633681926022-84c23e8cb2d6", 1200), alt: "Bright, modern salon interior with styling stations and round mirrors" },
      { src: unsplash("1521590832167-7bcbfaa6381f", 800), alt: "Blush salon chair in front of a styling mirror" },
      { src: unsplash("1516975080664-ed2fc6a32937", 800), alt: "Collection of soft beauty brushes in warm light" },
    ],
  },

  sections: {
    services: {
      eyebrow: "Signature Services",
      title: "Rituals for",
      accent: "every",
      titleEnd: "kind of beautiful.",
      intro: "Each service begins with a personal consultation and finishes with a signature style. Choose one to begin your booking.",
    },
    gallery: {
      eyebrow: "Selected Work",
      title: "The Hairstyle",
      accent: "Edit.",
      titleEnd: "",
      intro: "Cuts, colour and treatments — a portfolio of looks to inspire your next appointment. Tap any image to view it in full.",
    },
    experts: {
      eyebrow: "Meet Our Experts",
      title: "The hands behind",
      accent: "your signature look.",
      titleEnd: "",
      intro: "A small team of specialists, each devoted to one craft. Book with the expert who suits your style — or let us match you.",
    },
    transformations: {
      eyebrow: "Before & After",
      title: "Transformations,",
      accent: "beautifully told.",
      titleEnd: "",
      intro:
        "Drag the slider to reveal the change. Every transformation starts with an honest consultation about what your hair can achieve — and how to keep it healthy.",
    },
    packages: {
      eyebrow: "Beauty Packages",
      title: "Curated",
      accent: "experiences.",
      titleEnd: "",
      intro: "Thoughtfully paired services for life's big moments — and the small ones that deserve a little luxury.",
    },
    reviews: { eyebrow: "Client Love", title: "", accent: "", titleEnd: "", intro: "" },
    booking: {
      eyebrow: "Reserve Your Visit",
      title: "Book your",
      accent: "moment.",
      titleEnd: "",
      intro: "Choose your service, stylist and preferred time. We'll confirm your appointment personally on WhatsApp.",
    },
    faq: {
      eyebrow: "Good to Know",
      title: "Questions,",
      accent: "answered.",
      titleEnd: "",
      intro: "Everything you might want to know before your visit. Can't find what you're looking for? We're a message away.",
    },
    contact: { eyebrow: "Visit the Salon", title: "Come in,", accent: "slow down.", titleEnd: "", intro: "" },
    footer: { eyebrow: "Your next chapter", title: "Ready for Your Next", accent: "Beautiful Transformation?", titleEnd: "", intro: "" },
  },

  services,
  gallery: {
    categories: galleryFilters.filter((f) => f.id !== "all").map((f) => ({ id: f.id, label: f.label })),
    items: gallery,
  },
  stylists,
  transformations: transformations.map((t) => ({ ...t, beforeImage: "" })),
  packages,
  testimonials,
  faqs,
};
