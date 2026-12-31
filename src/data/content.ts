/**
 * Site content. Prices, durations, stylists, reviews and FAQ answers
 * are PLACEHOLDERS — replace them with client-approved details.
 * Photos are Unsplash stock imagery chosen as visual direction;
 * swap in the salon's own photography before launch.
 */

export const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

/* ───────────────────────── Services ───────────────────────── */

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number; // starting price
  duration: string; // shown to clients
  minutes: number; // used to work out the last bookable slot
  image: string;
  alt: string;
};

export const services: Service[] = [
  {
    id: "cut-style",
    name: "Haircuts & Styling",
    description:
      "A consultation-led cut, shaped to your face, texture and lifestyle, finished with a signature style.",
    price: 4500,
    duration: "60 min",
    minutes: 60,
    image: unsplash("1560869713-7d0a29430803"),
    alt: "Stylist curling long brunette hair with a curling iron",
  },
  {
    id: "colour",
    name: "Hair Colouring",
    description:
      "Rich, dimensional colour — from glossy brunettes to soft pastels — with bond-protecting care built in.",
    price: 9500,
    duration: "2 hrs",
    minutes: 120,
    image: unsplash("1634449571010-02389ed0f9b0"),
    alt: "Colourist rinsing freshly coloured blonde hair at the basin",
  },
  {
    id: "balayage",
    name: "Balayage & Highlights",
    description:
      "Hand-painted, sun-kissed dimension that grows out beautifully and keeps your colour effortless.",
    price: 16500,
    duration: "3 hrs",
    minutes: 180,
    image: unsplash("1522337360788-8b13dee7a37e"),
    alt: "Woman from behind showing long caramel balayage hair",
  },
  {
    id: "treatments",
    name: "Hair Treatments",
    description:
      "Restorative keratin, gloss and bond-repair rituals that bring back shine, strength and softness.",
    price: 7500,
    duration: "90 min",
    minutes: 90,
    image: unsplash("1595476108010-b4d1f102b1b1"),
    alt: "Stylist washing a relaxed client's hair at the basin",
  },
  {
    id: "bridal",
    name: "Bridal Hair Styling",
    description:
      "Romantic updos, soft waves and veil-ready styling, with a trial session to perfect your look.",
    price: 25000,
    duration: "2–3 hrs",
    minutes: 150,
    image: unsplash("1582095133179-bfd08e2fc6b3"),
    alt: "Stylist pinning a sculpted bridal updo",
  },
  {
    id: "blowout",
    name: "Blowouts",
    description:
      "Smooth, voluminous, camera-ready hair — the perfect finish for an event or simply a good week.",
    price: 3500,
    duration: "45 min",
    minutes: 45,
    image: unsplash("1562322140-8baeececf3df"),
    alt: "Stylist blow-drying a client's hair in a bright salon",
  },
  {
    id: "extensions",
    name: "Hair Extensions",
    description:
      "Seamless length and volume, colour-matched and fitted to blend naturally with your own hair.",
    price: 30000,
    duration: "3 hrs",
    minutes: 180,
    image: unsplash("1496440737103-cd596325d314"),
    alt: "Model with very long flowing brunette hair",
  },
  {
    id: "spa",
    name: "Hair Spa & Care",
    description:
      "A slow, sensory ritual: scalp massage, deep conditioning and a calming cleanse to reset your hair.",
    price: 6000,
    duration: "75 min",
    minutes: 75,
    image: unsplash("1540555700478-4be289fbecef"),
    alt: "Spa still life with folded towel, bottle, candle and pink tulips",
  },
];

/* ───────────────────────── Gallery ───────────────────────── */

export type GalleryCategory = "haircuts" | "coloring" | "bridal" | "treatments";

export const galleryFilters: { id: GalleryCategory | "all"; label: string }[] = [
  { id: "all", label: "All Styles" },
  { id: "haircuts", label: "Haircuts" },
  { id: "coloring", label: "Coloring" },
  { id: "bridal", label: "Bridal" },
  { id: "treatments", label: "Treatments" },
];

export type GalleryItem = {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  image: string;
  alt: string;
  /** Layout hint for the editorial grid. */
  size: "tall" | "wide" | "square";
};

export const gallery: GalleryItem[] = [
  {
    id: "g1",
    title: "Sunlit Balayage",
    caption: "Soft caramel ribbons, lived-in finish",
    category: "coloring",
    image: unsplash("1504703395950-b89145a5425b", 1200),
    alt: "Woman with shoulder-length sunlit balayage",
    size: "tall",
  },
  {
    id: "g2",
    title: "The Copper Bob",
    caption: "Chin-length bob with a warm copper glow",
    category: "haircuts",
    image: unsplash("1438761681033-6461ffad8d80", 1200),
    alt: "Woman with a copper chin-length bob",
    size: "square",
  },
  {
    id: "g3",
    title: "Romantic Bridal Waves",
    caption: "Half-up curls designed around the veil",
    category: "bridal",
    image: unsplash("1591604466107-ec97de577aff", 1400),
    alt: "Bride with a soft curled updo and veil",
    size: "wide",
  },
  {
    id: "g4",
    title: "Lilac Waves",
    caption: "Pastel colour melt on long beach waves",
    category: "coloring",
    image: unsplash("1492106087820-71f1a00d2b11", 1200),
    alt: "Model with long lilac wavy hair",
    size: "tall",
  },
  {
    id: "g5",
    title: "Natural Curl Definition",
    caption: "Hydration ritual and curl-by-curl shaping",
    category: "treatments",
    image: unsplash("1519699047748-de8e457a634e", 1200),
    alt: "Woman with voluminous natural curls",
    size: "square",
  },
  {
    id: "g6",
    title: "The Glossy Lob",
    caption: "Blunt long bob with mirror shine",
    category: "haircuts",
    image: unsplash("1509967419530-da38b4704bc6", 1200),
    alt: "Woman with a glossy brunette long bob",
    size: "tall",
  },
  {
    id: "g7",
    title: "Braided Chignon",
    caption: "Textured braids gathered into a low bun",
    category: "bridal",
    image: unsplash("1626954079979-ec4f7b05e032", 1200),
    alt: "Braided low chignon decorated with hair ornaments",
    size: "tall",
  },
  {
    id: "g8",
    title: "Copper Glaze",
    caption: "Rich red with a translucent gloss",
    category: "coloring",
    image: unsplash("1526510747491-58f928ec870f", 1200),
    alt: "Woman with long copper-red hair",
    size: "square",
  },
  {
    id: "g9",
    title: "Pixie Crop",
    caption: "Precision short cut with soft texture",
    category: "haircuts",
    image: unsplash("1506863530036-1efeddceb993", 1200),
    alt: "Black-and-white portrait of a woman with a pixie cut",
    size: "square",
  },
  {
    id: "g10",
    title: "Keratin Smooth",
    caption: "Frizz-free, fluid and touchably soft",
    category: "treatments",
    image: unsplash("1544005313-94ddf0286df2", 1200),
    alt: "Woman with long smooth brunette hair at sunset",
    size: "tall",
  },
  {
    id: "g11",
    title: "Ash Melt Bob",
    caption: "Cool ash blonde blended from a shadow root",
    category: "coloring",
    image: unsplash("1499557354967-2b2d8910bcca", 1200),
    alt: "Side profile of a woman with an ash blonde bob",
    size: "square",
  },
  {
    id: "g12",
    title: "Curtain Fringe Shag",
    caption: "Face-framing layers with a soft fringe",
    category: "haircuts",
    image: unsplash("1520813792240-56fc4a3765a7", 1200),
    alt: "Smiling woman with a layered cut and curtain fringe",
    size: "square",
  },
  {
    id: "g13",
    title: "Ballerina Top Knot",
    caption: "Polished high bun with a soft fringe",
    category: "bridal",
    image: unsplash("1531746020798-e6953c6e8e04", 1200),
    alt: "Woman with a sleek high top knot and fringe",
    size: "tall",
  },
  {
    id: "g14",
    title: "Silk Blowout",
    caption: "Bouncy, polished volume that lasts",
    category: "treatments",
    image: unsplash("1580618672591-eb180b1a973f", 1200),
    alt: "Stylist blow-drying long hair with a round brush",
    size: "tall",
  },
  {
    id: "g15",
    title: "Brunette Dimension",
    caption: "Deep chocolate base with bronze lights",
    category: "coloring",
    image: unsplash("1524504388940-b1c1722653e1", 1200),
    alt: "Woman with long dimensional brunette waves",
    size: "wide",
  },
];

/* ───────────────────────── Stylists ───────────────────────── */

export type Stylist = {
  id: string;
  role: string;
  name: string; // placeholder until the client provides it
  specialization: string;
  experience: string;
  bio: string;
  image: string;
  alt: string;
};

export const stylists: Stylist[] = [
  {
    id: "st-1",
    role: "Creative Director",
    name: "Stylist name to be added",
    specialization: "Precision cuts & restyles",
    experience: "Experience — to be confirmed",
    bio: "Leads the atelier's cutting philosophy: shapes that move naturally and look effortless long after you leave.",
    image: unsplash("1580489944761-15a19d654956", 1000),
    alt: "Smiling stylist with dark hair in a messy bun",
  },
  {
    id: "st-2",
    role: "Colour Director",
    name: "Stylist name to be added",
    specialization: "Balayage & colour correction",
    experience: "Experience — to be confirmed",
    bio: "A hand-painting specialist who builds soft, dimensional colour tailored to skin tone and lifestyle.",
    image: unsplash("1531123897727-8f129e1688ce", 1000),
    alt: "Portrait of an elegant stylist in a white collar",
  },
  {
    id: "st-3",
    role: "Bridal Artist",
    name: "Stylist name to be added",
    specialization: "Bridal & occasion hair",
    experience: "Experience — to be confirmed",
    bio: "Creates romantic, long-wearing bridal styles — from first trial to the final pin on the day.",
    image: unsplash("1567532939604-b6b5b0db2604", 1000),
    alt: "Smiling stylist with long dark hair",
  },
  {
    id: "st-4",
    role: "Treatment Specialist",
    name: "Stylist name to be added",
    specialization: "Scalp, repair & smoothing",
    experience: "Experience — to be confirmed",
    bio: "Focuses on hair health: diagnosing damage and designing restorative treatment plans that last.",
    image: unsplash("1488426862026-3ee34a7d66df", 1000),
    alt: "Portrait of a stylist with dark hair and a denim jacket",
  },
];

/* ───────────────────────── Transformations ───────────────────────── */

export type Transformation = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
  /** CSS filter applied to make the illustrative "before" frame. */
  beforeFilter: string;
};

/**
 * ILLUSTRATIVE ONLY: the "before" frame is the same photo with a filter.
 * Replace each with a real before/after pair (add a `before` image) once
 * the salon supplies consented client photos.
 */
export const transformations: Transformation[] = [
  {
    id: "t1",
    title: "Auburn Gloss Revival",
    category: "Colouring",
    description:
      "Faded, brassy lengths refreshed with a rich auburn tone and a high-shine gloss for a healthy, reflective finish.",
    image: unsplash("1529626455594-4ff0802cfb7e", 1400),
    alt: "Woman with glossy auburn hair",
    beforeFilter: "grayscale(0.85) brightness(0.92) contrast(0.85)",
  },
  {
    id: "t2",
    title: "Honey Blonde Lift",
    category: "Balayage",
    description:
      "A soft, hand-painted lift from a flat base to warm honey ribbons — bright around the face, seamless at the root.",
    image: unsplash("1546961329-78bef0414d7c", 1400),
    alt: "Smiling woman with honey blonde waves",
    beforeFilter: "sepia(0.55) saturate(0.4) brightness(0.8) contrast(0.9)",
  },
  {
    id: "t3",
    title: "Vivid Colour Melt",
    category: "Creative Colour",
    description:
      "Lightened and painted into a fluid violet-to-gold melt for a statement look with healthy, intact lengths.",
    image: unsplash("1554519515-242161756769", 1400),
    alt: "Woman from behind with vivid multicoloured hair",
    beforeFilter: "grayscale(1) brightness(0.85)",
  },
];

/* ───────────────────────── Packages ───────────────────────── */

export type BeautyPackage = {
  id: string;
  name: string;
  tagline: string;
  includes: string[];
  price: number;
  serviceId: string; // which service to preselect when booking
  image: string;
  alt: string;
};

export const packages: BeautyPackage[] = [
  {
    id: "pkg-bridal",
    name: "Bridal Beauty",
    tagline: "For the day you'll remember forever",
    includes: ["Pre-wedding consultation", "Bridal hair trial", "Wedding-day styling", "Veil & accessory fitting"],
    price: 45000,
    serviceId: "bridal",
    image: unsplash("1537633552985-df8429e8048b", 1200),
    alt: "Bride with a flowing cathedral veil on the shore",
  },
  {
    id: "pkg-transform",
    name: "Hair Transformation",
    tagline: "A whole new you, start to finish",
    includes: ["Colour consultation", "Balayage or full colour", "Restyle cut", "Bond-repair treatment"],
    price: 24000,
    serviceId: "balayage",
    image: unsplash("1508214751196-bcfd4ca60f91", 1200),
    alt: "Smiling woman with soft blonde layered hair",
  },
  {
    id: "pkg-spa",
    name: "Hair Spa & Relaxation",
    tagline: "Slow down, breathe, restore",
    includes: ["Aromatherapy scalp massage", "Deep-conditioning mask", "Steam treatment", "Signature blow-dry"],
    price: 9500,
    serviceId: "spa",
    image: unsplash("1600334089648-b0d9d3028eb2", 1200),
    alt: "Warm spa stones and white orchids",
  },
  {
    id: "pkg-cut",
    name: "Cut & Style Edit",
    tagline: "Your signature shape, perfected",
    includes: ["Style consultation", "Precision haircut", "Gloss treatment", "Styling lesson"],
    price: 8500,
    serviceId: "cut-style",
    image: unsplash("1595475884562-073c30d45670", 1200),
    alt: "Hands holding salon brushes, scissors and colour tools",
  },
];

/* ───────────────────────── Testimonials ───────────────────────── */

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  service: string;
  rating: number;
};

/** SAMPLE REVIEWS — replace with real, client-approved customer reviews. */
export const testimonials: Testimonial[] = [
  {
    id: "r1",
    quote:
      "Sample review — The consultation felt so personal. My balayage looks soft and natural, exactly what I asked for, and it's grown out beautifully.",
    name: "Sample client",
    service: "Balayage & Highlights",
    rating: 5,
  },
  {
    id: "r2",
    quote:
      "Sample review — My bridal hair stayed perfect from the ceremony to the last dance. The trial made me feel completely confident on the day.",
    name: "Sample client",
    service: "Bridal Hair Styling",
    rating: 5,
  },
  {
    id: "r3",
    quote:
      "Sample review — The hair spa ritual is pure calm. My hair hasn't felt this soft and healthy in years, and the space is beautiful.",
    name: "Sample client",
    service: "Hair Spa & Care",
    rating: 5,
  },
  {
    id: "r4",
    quote:
      "Sample review — I came in wanting a change and left with the best cut of my life. Thoughtful, precise and so easy to style at home.",
    name: "Sample client",
    service: "Haircuts & Styling",
    rating: 5,
  },
];

/* ───────────────────────── FAQ ───────────────────────── */

/** Draft answers — confirm every policy with the salon before launch. */
export const faqs: { q: string; a: string }[] = [
  {
    q: "How do I book an appointment?",
    a: "Use the booking section on this page to choose your service, stylist, date and time, then send your request via WhatsApp. The salon will reply to confirm your appointment.",
  },
  {
    q: "Do I need to book in advance?",
    a: "We recommend booking a few days ahead, especially for colour, balayage and weekend appointments. Bridal clients should book as early as possible to secure trial and wedding dates.",
  },
  {
    q: "What services do you offer?",
    a: "Haircuts and styling, colouring, balayage and highlights, restorative treatments, bridal styling, blowouts, extensions and hair spa rituals. See the Signature Services section for details.",
  },
  {
    q: "Can I choose my preferred stylist?",
    a: "Yes. Choose a stylist in the booking form, or select “Any available stylist” and we'll match you with the best expert for your service.",
  },
  {
    q: "What should I do if I need to reschedule?",
    a: "Message us on WhatsApp or call the salon as early as possible and we'll find you a new time. Our full rescheduling policy will be confirmed at booking.",
  },
  {
    q: "Do you offer bridal hair services?",
    a: "Absolutely. Our bridal service includes a consultation and trial so your look is perfected before the day. Ask about our Bridal Beauty package.",
  },
];
