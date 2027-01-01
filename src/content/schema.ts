/**
 * The shape of every editable section of the website.
 *
 * These schemas are the single source of truth: the admin panel validates
 * every save against them on the server, and the public site re-validates
 * what it reads from the database (falling back to the defaults if a stored
 * section is ever invalid). Limits are deliberately strict so nothing
 * oversized or unexpected can be stored or rendered.
 */
import { z } from "zod";

/* ───────────── building blocks ───────────── */

/** The site uses plain "-" everywhere, so long dashes typed or pasted anywhere are converted. */
export const plainDashes = (s: string) => s.replace(/[\u2013\u2014]/g, "-");

const str = (max: number) => z.string().trim().overwrite(plainDashes).max(max);
const req = (max: number) => z.string().trim().overwrite(plainDashes).min(1, "Required").max(max);

/** Lower-case slug used as a stable id (bookings and links refer to it). */
export const idSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(48)
  .regex(/^[a-z0-9][a-z0-9-]*$/, "Use lower-case letters, numbers and dashes only");

/** An image: an uploaded file (/media/…), a local file (/logo/…) or an https:// link. */
export const imageSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (v) => v === "" || (v.startsWith("/") && !v.startsWith("//") && !v.includes("..")) || /^https:\/\/[^\s"'<>]+$/.test(v),
    "Use an uploaded image or an https:// link",
  );

const httpsUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || /^https:\/\/[^\s"'<>]+$/.test(v), "Must start with https://");

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (24-hour)");

const list = <T extends z.ZodType>(item: T, max: number) => z.array(item).max(max);

const uniqueIds = <T extends { id: string }>(items: T[], ctx: z.RefinementCtx) => {
  const seen = new Set<string>();
  items.forEach((it, i) => {
    if (seen.has(it.id)) ctx.addIssue({ code: "custom", message: `Duplicate id "${it.id}"`, path: [i, "id"] });
    seen.add(it.id);
  });
};

/* ───────────── settings (brand, contact, hours…) ───────────── */

export const dayHoursSchema = z
  .object({ closed: z.boolean(), open: time, close: time })
  .refine((d) => d.closed || d.open < d.close, { message: "Closing time must be after opening time", path: ["close"] });

export const settingsSchema = z.object({
  showPlaceholderNotes: z.boolean(),
  brand: z.object({
    name: req(60),
    tagline: str(60),
    description: str(300),
    logo: imageSchema,
    emblem: imageSchema,
  }),
  currency: req(8),
  copyrightYear: z.number().int().min(2000).max(2100),
  contact: z.object({
    address: str(200),
    phone: str(30).refine((v) => v === "" || /^[+\d\s()-]{7,30}$/.test(v), "Digits, spaces, + ( ) and - only"),
    /** Digits only, with country code (e.g. 94777363007). */
    whatsapp: str(15).refine((v) => v === "" || /^\d{8,15}$/.test(v), "Digits only, with country code, e.g. 94777363007"),
    email: str(120).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email"),
    /** Only Google Maps embeds may be framed (see the CSP in next.config.ts). */
    mapEmbedUrl: str(2000).refine(
      (v) => v === "" || v.startsWith("https://www.google.com/maps/embed"),
      "Paste the src link from Google Maps → Share → Embed a map",
    ),
    mapLink: httpsUrl,
  }),
  social: z.object({ instagram: httpsUrl, facebook: httpsUrl }),
  /** Index 0 = Sunday … 6 = Saturday. */
  hours: z.array(dayHoursSchema).length(7),
  booking: z.object({
    slotIntervalMinutes: z.number().int().min(5).max(240),
    maxDaysAhead: z.number().int().min(1).max(365),
    minLeadMinutes: z.number().int().min(0).max(2880),
  }),
  stats: list(z.object({ value: z.number().int().min(0).max(10_000_000), suffix: str(4), label: req(40) }), 4),
});

/* ───────────── hero ───────────── */

export const heroSchema = z.object({
  lines: list(z.object({ text: req(40), style: z.enum(["plain", "gold", "soft"]) }), 4).min(1),
  subtitle: str(300),
  primaryButton: req(40),
  secondaryButton: req(40),
  image: imageSchema,
  imageAlt: str(160),
  insetImage: imageSchema,
  insetAlt: str(160),
  avatars: list(imageSchema, 3),
  noteTitle: str(40),
  noteText: str(80),
  badgeText: str(40),
  captionLeft: str(40),
  captionRight: str(40),
  sideText: str(60),
  marquee: list(req(40), 16),
});

/* ───────────── about / story ───────────── */

export const aboutSchema = z.object({
  eyebrow: str(40),
  title: str(60),
  accent: str(60),
  story: str(1200),
  quote: str(200),
  pillars: list(z.object({ title: req(60), text: str(240) }), 4),
  images: list(z.object({ src: imageSchema, alt: str(160) }), 4),
  /** The Our Story photos are people cut out of their background, shown without frames. */
  cutouts: z.boolean().default(false),
});

/* ───────────── per-section headings ───────────── */

const headingSchema = z.object({
  eyebrow: str(40),
  title: str(80),
  accent: str(80),
  titleEnd: str(80),
  intro: str(400),
});
export type SectionHeadingContent = z.infer<typeof headingSchema>;

export const sectionKeys = ["services", "gallery", "experts", "transformations", "packages", "reviews", "booking", "faq", "contact", "footer"] as const;
/** The closing call-to-action can also show a person cut out of their background. */
const closingSchema = headingSchema.extend({ image: imageSchema.default(""), imageAlt: str(160).default("") });
export const sectionsSchema = z.object({
  ...(Object.fromEntries(sectionKeys.map((k) => [k, headingSchema])) as Record<(typeof sectionKeys)[number], typeof headingSchema>),
  footer: closingSchema,
});

/* ───────────── collections ───────────── */

export const serviceSchema = z.object({
  id: idSchema,
  name: req(60),
  description: str(400),
  price: z.number().int().min(0).max(10_000_000),
  duration: req(30),
  minutes: z.number().int().min(5).max(720),
  image: imageSchema,
  alt: str(160),
});
export const servicesSchema = list(serviceSchema, 40).superRefine(uniqueIds);

export const galleryItemSchema = z.object({
  id: idSchema,
  title: req(60),
  caption: str(160),
  category: idSchema,
  image: imageSchema,
  alt: str(160),
  size: z.enum(["tall", "wide", "square"]),
});
export const gallerySchema = z
  .object({
    categories: list(z.object({ id: idSchema, label: req(30) }), 12).superRefine(uniqueIds),
    items: list(galleryItemSchema, 80).superRefine(uniqueIds),
  })
  .superRefine((g, ctx) => {
    const ids = new Set(g.categories.map((c) => c.id));
    g.items.forEach((it, i) => {
      if (!ids.has(it.category)) ctx.addIssue({ code: "custom", message: `Unknown category "${it.category}"`, path: ["items", i, "category"] });
    });
  });

export const stylistSchema = z.object({
  id: idSchema,
  role: req(60),
  name: str(60),
  specialization: str(80),
  experience: str(80),
  bio: str(400),
  image: imageSchema,
  alt: str(160),
});
export const stylistsSchema = list(stylistSchema, 24).superRefine(uniqueIds);

export const transformationSchema = z.object({
  id: idSchema,
  title: req(60),
  category: str(40),
  description: str(400),
  image: imageSchema,
  /** Optional real "before" photo; without one the after photo is shown with `beforeFilter`. */
  beforeImage: imageSchema,
  alt: str(160),
  /** "slider" for two photos taken from the same position, "side" for different positions. */
  layout: z.enum(["slider", "side"]).default("slider"),
  beforeFilter: str(120).refine((v) => /^[a-z0-9\s().%,-]*$/i.test(v), "Only CSS filter functions, e.g. saturate(0.6) brightness(0.9)"),
});
export const transformationsSchema = list(transformationSchema, 16).superRefine(uniqueIds);

export const packageSchema = z.object({
  id: idSchema,
  name: req(60),
  tagline: str(120),
  includes: list(req(80), 10),
  price: z.number().int().min(0).max(10_000_000),
  serviceId: idSchema,
  image: imageSchema,
  alt: str(160),
});
export const packagesSchema = list(packageSchema, 12).superRefine(uniqueIds);

export const testimonialSchema = z.object({
  id: idSchema,
  quote: req(600),
  name: req(60),
  service: str(60),
  rating: z.number().int().min(1).max(5),
});
export const testimonialsSchema = list(testimonialSchema, 30).superRefine(uniqueIds);

export const faqSchema = z.object({ q: req(200), a: req(1000) });
export const faqsSchema = list(faqSchema, 30);

/* ───────────── everything together ───────────── */

export const contentSchemas = {
  settings: settingsSchema,
  hero: heroSchema,
  about: aboutSchema,
  sections: sectionsSchema,
  services: servicesSchema,
  gallery: gallerySchema,
  stylists: stylistsSchema,
  transformations: transformationsSchema,
  packages: packagesSchema,
  testimonials: testimonialsSchema,
  faqs: faqsSchema,
} as const;

export type ContentKey = keyof typeof contentSchemas;
export const contentKeys = Object.keys(contentSchemas) as ContentKey[];
export const isContentKey = (k: string): k is ContentKey => Object.hasOwn(contentSchemas, k);

export type SiteContent = { [K in ContentKey]: z.infer<(typeof contentSchemas)[K]> };
export type Settings = SiteContent["settings"];
export type Hero = SiteContent["hero"];
export type About = SiteContent["about"];
export type Sections = SiteContent["sections"];
export type Service = z.infer<typeof serviceSchema>;
export type GalleryContent = SiteContent["gallery"];
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type Stylist = z.infer<typeof stylistSchema>;
export type Transformation = z.infer<typeof transformationSchema>;
export type BeautyPackage = z.infer<typeof packageSchema>;
export type Testimonial = z.infer<typeof testimonialSchema>;
export type Faq = z.infer<typeof faqSchema>;
