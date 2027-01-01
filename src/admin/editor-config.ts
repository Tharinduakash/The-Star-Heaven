import type { ContentKey } from "@/content/schema";

/**
 * Describes the form for each editable section. The admin editor renders
 * these generically; the server re-validates every save against the zod
 * schemas in src/content/schema.ts.
 */
export type Field =
  | { type: "text" | "textarea" | "image" | "time"; key: string; label: string; help?: string; placeholder?: string; rows?: number }
  | { type: "number"; key: string; label: string; help?: string; min?: number; max?: number }
  | { type: "toggle"; key: string; label: string; help?: string }
  | { type: "select"; key: string; label: string; help?: string; options: { value: string; label: string }[] | "galleryCategories" | "services" }
  | { type: "strings"; key: string; label: string; help?: string; max?: number; itemLabel?: string; image?: boolean }
  | { type: "group"; key: string; label: string; help?: string; fields: Field[] }
  | { type: "list"; key: string; label: string; help?: string; fields: Field[]; titleKey: string; max?: number; newItem: () => Record<string, unknown> }
  | { type: "hours"; key: string; label: string; help?: string };

export type EditorSection = {
  key: ContentKey;
  label: string;
  description: string;
  /** Array sections are edited as a list under the key "items". */
  isList?: boolean;
  fields: Field[];
};

const heading = (key: string, label: string, extra: Field[] = []): Field => ({
  type: "group",
  key,
  label,
  fields: [
    { type: "text", key: "eyebrow", label: "Small label above" },
    { type: "text", key: "title", label: "Title" },
    { type: "text", key: "accent", label: "Gold italic words", help: "Shown in shimmering gold after the title." },
    { type: "text", key: "titleEnd", label: "Words after the gold part" },
    { type: "textarea", key: "intro", label: "Intro text", rows: 3 },
    ...extra,
  ],
});

const slug = () => `item-${Math.random().toString(36).slice(2, 8)}`;
const idField: Field = { type: "text", key: "id", label: "ID", help: "Short code with lower-case letters, numbers and dashes. Keep it unchanged once bookings use it." };
const imageFields: Field[] = [
  { type: "image", key: "image", label: "Photo" },
  { type: "text", key: "alt", label: "Photo description", help: "Describes the photo for screen readers and Google." },
];

export const editorSections: EditorSection[] = [
  {
    key: "settings",
    label: "Settings",
    description: "Salon name, logo, contact details, opening hours, booking rules and the numbers shown on the page.",
    fields: [
      { type: "toggle", key: "showPlaceholderNotes", label: "Show “placeholder” tags", help: "Turn off once real details, prices and photos are in place." },
      {
        type: "group",
        key: "brand",
        label: "Brand",
        fields: [
          { type: "text", key: "name", label: "Salon name" },
          { type: "text", key: "tagline", label: "Tagline" },
          { type: "textarea", key: "description", label: "Short description", help: "Used in the footer and by Google.", rows: 3 },
          { type: "image", key: "logo", label: "Full logo (with wording)" },
          { type: "image", key: "emblem", label: "Emblem (menu bar logo)" },
        ],
      },
      { type: "text", key: "currency", label: "Currency", placeholder: "LKR" },
      { type: "number", key: "copyrightYear", label: "Copyright year", min: 2000, max: 2100 },
      {
        type: "group",
        key: "contact",
        label: "Contact",
        fields: [
          { type: "textarea", key: "address", label: "Address", rows: 2 },
          { type: "text", key: "phone", label: "Phone", placeholder: "0777 363 007" },
          { type: "text", key: "whatsapp", label: "WhatsApp number", help: "Digits only with country code, e.g. 94777363007.", placeholder: "94777363007" },
          { type: "text", key: "email", label: "Email" },
          { type: "text", key: "mapEmbedUrl", label: "Google Maps embed link", help: "Google Maps → Share → Embed a map → copy only the link inside src=\"…\"." },
          { type: "text", key: "mapLink", label: "“Get directions” link", placeholder: "https://maps.app.goo.gl/…" },
        ],
      },
      {
        type: "group",
        key: "social",
        label: "Social media",
        fields: [
          { type: "text", key: "instagram", label: "Instagram link" },
          { type: "text", key: "facebook", label: "Facebook link" },
        ],
      },
      { type: "hours", key: "hours", label: "Opening hours", help: "Used for the hours list and the booking time slots." },
      {
        type: "group",
        key: "booking",
        label: "Booking rules",
        fields: [
          { type: "number", key: "slotIntervalMinutes", label: "Minutes between time slots", min: 5, max: 240 },
          { type: "number", key: "maxDaysAhead", label: "How many days ahead clients can book", min: 1, max: 365 },
          { type: "number", key: "minLeadMinutes", label: "Minimum notice for same-day bookings (minutes)", min: 0, max: 2880 },
        ],
      },
      {
        type: "list",
        key: "stats",
        label: "Numbers on the page",
        titleKey: "label",
        max: 4,
        newItem: () => ({ value: 0, suffix: "+", label: "New figure" }),
        fields: [
          { type: "number", key: "value", label: "Number", min: 0 },
          { type: "text", key: "suffix", label: "After the number", placeholder: "+" },
          { type: "text", key: "label", label: "Label" },
        ],
      },
    ],
  },
  {
    key: "hero",
    label: "Hero (top of page)",
    description: "The big headline, buttons and photos people see first.",
    fields: [
      {
        type: "list",
        key: "lines",
        label: "Headline lines",
        titleKey: "text",
        max: 4,
        newItem: () => ({ text: "New line", style: "plain" }),
        fields: [
          { type: "text", key: "text", label: "Text" },
          {
            type: "select",
            key: "style",
            label: "Style",
            options: [
              { value: "plain", label: "White" },
              { value: "gold", label: "Gold italic (shimmer)" },
              { value: "soft", label: "Soft lilac italic" },
            ],
          },
        ],
      },
      { type: "textarea", key: "subtitle", label: "Text under the headline", rows: 3 },
      { type: "text", key: "primaryButton", label: "Gold button text" },
      { type: "text", key: "secondaryButton", label: "Outline button text" },
      { type: "image", key: "image", label: "Main photo" },
      { type: "text", key: "imageAlt", label: "Main photo description" },
      { type: "text", key: "noteTitle", label: "Note under the headline (title)" },
      { type: "text", key: "noteText", label: "Note under the headline (text)" },
      { type: "strings", key: "marquee", label: "Scrolling band words", max: 16, itemLabel: "Word" },
    ],
  },
  {
    key: "about",
    label: "Our Story",
    description: "The introduction section with the photo collage and three promises.",
    fields: [
      { type: "text", key: "eyebrow", label: "Small label above" },
      { type: "text", key: "title", label: "Title" },
      { type: "text", key: "accent", label: "Gold italic line" },
      { type: "textarea", key: "story", label: "Story", rows: 6 },
      { type: "textarea", key: "quote", label: "Quote card", rows: 2 },
      {
        type: "list",
        key: "pillars",
        label: "Promises",
        titleKey: "title",
        max: 4,
        newItem: () => ({ title: "New promise", text: "" }),
        fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "textarea", key: "text", label: "Text", rows: 2 },
        ],
      },
      {
        type: "list",
        key: "images",
        label: "Photos (first: the salon, shown in Visit the Salon; the others: Our Story)",
        titleKey: "alt",
        max: 4,
        newItem: () => ({ src: "", alt: "" }),
        fields: [
          { type: "image", key: "src", label: "Photo" },
          { type: "text", key: "alt", label: "Photo description" },
        ],
      },
      { type: "toggle", key: "cutouts", label: "Our Story photos are cut-outs", help: "On: up to three people with a transparent background (PNG or WebP) stand together without frames, the last one in front. Off: two normal photos in frames." },
    ],
  },
  {
    key: "sections",
    label: "Section headings",
    description: "Titles and intro text of each section on the page.",
    fields: [
      heading("services", "Services"),
      heading("gallery", "Hairstyles gallery"),
      heading("experts", "Our experts"),
      heading("transformations", "Before & after"),
      heading("packages", "Packages"),
      heading("reviews", "Reviews"),
      heading("booking", "Booking"),
      heading("faq", "FAQ"),
      heading("contact", "Contact"),
      heading("footer", "Footer call-to-action", [
        { type: "image", key: "image", label: "Cut-out photo", help: "A person with a transparent background (PNG or WebP). Leave empty to show the logo." },
        { type: "text", key: "imageAlt", label: "Photo description" },
      ]),
    ],
  },
  {
    key: "services",
    label: "Services",
    description: "Services, prices and durations. The booking form uses this list.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Services",
        titleKey: "name",
        max: 40,
        newItem: () => ({ id: slug(), name: "New service", description: "", price: 0, duration: "60 min", minutes: 60, image: "", alt: "" }),
        fields: [
          { type: "text", key: "name", label: "Name" },
          { type: "textarea", key: "description", label: "Description", rows: 3 },
          { type: "number", key: "price", label: "Starting price", min: 0 },
          { type: "text", key: "duration", label: "Duration shown to clients", placeholder: "60 min" },
          { type: "number", key: "minutes", label: "Length in minutes (for time slots)", min: 5, max: 720 },
          ...imageFields,
          idField,
        ],
      },
    ],
  },
  {
    key: "gallery",
    label: "Hairstyles gallery",
    description: "Gallery photos and the filter categories.",
    fields: [
      {
        type: "list",
        key: "categories",
        label: "Filter categories",
        titleKey: "label",
        max: 12,
        newItem: () => ({ id: slug(), label: "New category" }),
        fields: [
          { type: "text", key: "label", label: "Label" },
          { ...idField, help: "Short code; photos refer to it." },
        ],
      },
      {
        type: "list",
        key: "items",
        label: "Photos",
        titleKey: "title",
        max: 80,
        newItem: () => ({ id: slug(), title: "New look", caption: "", category: "", image: "", alt: "", size: "square" }),
        fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "caption", label: "Caption" },
          { type: "select", key: "category", label: "Category", options: "galleryCategories" },
          {
            type: "select",
            key: "size",
            label: "Tile shape",
            options: [
              { value: "square", label: "Square" },
              { value: "tall", label: "Tall" },
              { value: "wide", label: "Wide" },
            ],
          },
          ...imageFields,
          idField,
        ],
      },
    ],
  },
  {
    key: "stylists",
    label: "Our experts",
    description: "Team members clients can choose when booking.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Experts",
        titleKey: "role",
        max: 24,
        newItem: () => ({ id: slug(), role: "Stylist", name: "", specialization: "", experience: "", bio: "", image: "", alt: "" }),
        fields: [
          { type: "text", key: "role", label: "Role / title" },
          { type: "text", key: "name", label: "Name" },
          { type: "text", key: "specialization", label: "Specialisation" },
          { type: "text", key: "experience", label: "Experience" },
          { type: "textarea", key: "bio", label: "Short bio", rows: 3 },
          ...imageFields,
          idField,
        ],
      },
    ],
  },
  {
    key: "transformations",
    label: "Before & after",
    description: "Comparison slider pairs. Add a real “before” photo for each, with the client's consent.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Transformations",
        titleKey: "title",
        max: 16,
        newItem: () => ({ id: slug(), title: "New transformation", category: "", description: "", image: "", beforeImage: "", layout: "side", alt: "", beforeFilter: "" }),
        fields: [
          { type: "text", key: "title", label: "Title" },
          { type: "text", key: "category", label: "Category label" },
          { type: "textarea", key: "description", label: "Description", rows: 3 },
          { type: "image", key: "image", label: "After photo" },
          { type: "image", key: "beforeImage", label: "Before photo", help: "Optional. Without it, the after photo is shown with a filter (illustrative only)." },
          { type: "text", key: "alt", label: "Photo description" },
          {
            type: "select",
            key: "layout",
            label: "How to show the photos",
            options: [
              { value: "side", label: "Side by side (best for most photos)" },
              { value: "slider", label: "Drag slider (both photos taken from the same position)" },
            ],
          },
          { type: "text", key: "beforeFilter", label: "Illustrative filter (if no before photo)", placeholder: "saturate(0.5) brightness(0.9)" },
          idField,
        ],
      },
    ],
  },
  {
    key: "packages",
    label: "Packages",
    description: "Bundled services with a combined price.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Packages",
        titleKey: "name",
        max: 12,
        newItem: () => ({ id: slug(), name: "New package", tagline: "", includes: [], price: 0, serviceId: "", image: "", alt: "" }),
        fields: [
          { type: "text", key: "name", label: "Name" },
          { type: "text", key: "tagline", label: "Tagline" },
          { type: "strings", key: "includes", label: "What's included", max: 10, itemLabel: "Item" },
          { type: "number", key: "price", label: "Price", min: 0 },
          { type: "select", key: "serviceId", label: "Service to pre-select when booking", options: "services" },
          ...imageFields,
          idField,
        ],
      },
    ],
  },
  {
    key: "testimonials",
    label: "Reviews you add",
    description: "Reviews you type in yourself, for example from WhatsApp or Google. Reviews sent through the website are under Client reviews. Only publish genuine reviews, with permission.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Reviews",
        titleKey: "name",
        max: 30,
        newItem: () => ({ id: slug(), quote: "", name: "", service: "", rating: 5 }),
        fields: [
          { type: "textarea", key: "quote", label: "Review", rows: 4 },
          { type: "text", key: "name", label: "Client name (as they agreed to be shown)" },
          { type: "text", key: "service", label: "Service" },
          { type: "number", key: "rating", label: "Stars (1-5)", min: 1, max: 5 },
          idField,
        ],
      },
    ],
  },
  {
    key: "faqs",
    label: "FAQ",
    description: "Questions and answers.",
    isList: true,
    fields: [
      {
        type: "list",
        key: "items",
        label: "Questions",
        titleKey: "q",
        max: 30,
        newItem: () => ({ q: "New question?", a: "" }),
        fields: [
          { type: "text", key: "q", label: "Question" },
          { type: "textarea", key: "a", label: "Answer", rows: 4 },
        ],
      },
    ],
  },
];

export const editorSection = (key: string) => editorSections.find((s) => s.key === key);
