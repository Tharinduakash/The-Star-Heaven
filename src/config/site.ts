import type { Settings } from "@/content/schema";

/**
 * DEFAULT settings, used until the owner saves their own in the admin panel
 * (Admin → Settings). After that the database copy is what the site shows.
 */
const open = (o: string, c: string) => ({ closed: false, open: o, close: c });

export const defaultSettings: Settings = {
  showPlaceholderNotes: false,

  brand: {
    name: "The Star Heaven",
    tagline: "Unisex Salon",
    description:
      "Your sanctuary To shine & unwind - a unisex salon for cuts, colour, straightening and restorative hair & scalp treatments.",
    /** Logo files in /public/logo (WebP, transparent). */
    logo: "/logo/the-star-heaven-logo.webp",
    emblem: "/logo/the-star-heaven-emblem.webp",
  },

  copyrightYear: 2026,

  /** Prices are shown as `${currency} ${price}`. */
  currency: "LKR",

  contact: {
    address: "Salon address - to be confirmed",
    phone: "0777 363 007",
    whatsapp: "94777363007", // digits only, with country code - confirm this number takes WhatsApp
    email: "",
    mapEmbedUrl: "",
    mapLink: "https://maps.google.com",
  },

  social: {
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
  },

  /** Index 0 = Sunday … 6 = Saturday. Drives the opening-hours list and the booking time slots. */
  hours: [
    { closed: true, open: "09:00", close: "19:00" },
    open("09:00", "19:00"),
    open("09:00", "19:00"),
    open("09:00", "19:00"),
    open("09:00", "20:00"),
    open("09:00", "20:00"),
    open("08:30", "18:00"),
  ],

  booking: {
    slotIntervalMinutes: 30,
    /** How far ahead clients may request an appointment. */
    maxDaysAhead: 60,
    /** Minimum notice for same-day requests. */
    minLeadMinutes: 60,
  },

  /** Sample figures - replace with the salon's real numbers. */
  stats: [
    { value: 12, suffix: "+", label: "Years of artistry" },
    { value: 4800, suffix: "+", label: "Happy clients" },
    { value: 1, suffix: "", label: "Dedicated owner-stylist" },
  ],
};

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "services", label: "Services" },
  { id: "hairstyles", label: "Hairstyles" },
  { id: "experts", label: "Our Experts" },
  { id: "reviews", label: "Reviews" },
  { id: "booking", label: "Booking" },
] as const;

/** One person working at the salon is "The Stylist", a team is "Our Experts". */
export const navLabel = (link: (typeof navLinks)[number], teamSize: number) =>
  link.id === "experts" && teamSize === 1 ? "The Stylist" : link.label;

export const dayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
