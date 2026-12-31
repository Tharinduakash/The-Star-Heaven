# Salon Website — single-page premium salon site

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where to edit content

Everything on the page is edited in the **admin panel at `/admin`**. See **[ADMIN.md](ADMIN.md)** for setup,
sign-in and security. The files below are only the *starter content*, shown until a section is saved in the admin
(and copied into the database by `npm run db:seed`):

| What | File |
| --- | --- |
| Starter settings (brand, contact, hours, booking rules, stats) | `src/config/site.ts` |
| Starter hero, story and section headings | `src/content/defaults.ts` |
| Starter services, gallery, stylists, before/after, packages, reviews, FAQ | `src/data/content.ts` |
| Rules every section must follow (validated on every save) | `src/content/schema.ts` |
| Colours & fonts | `src/app/globals.css` (`@theme`), `src/app/layout.tsx` |

## Before launch checklist

- Real brand name, address, phone, WhatsApp number (digits with country code), email, socials.
- Google Maps: paste an "Embed a map" URL into `contact.mapEmbedUrl`.
- Real prices/durations, stylist names, photos and bios, and genuine client reviews.
- Replace the stock Unsplash photos with the salon's own photography (put files in `/public`
  and use paths like `/gallery/balayage.jpg`; the loader in `src/lib/image-loader.ts` passes local paths through).
- Before/after section: currently **illustrative** (same photo with a filter). Add real, consented pairs.
- Confirm FAQ policies (booking, rescheduling).

## Booking

The booking wizard is **request-based**. Requests are sent to `/api/bookings`, stored with the client's details
encrypted, and appear in **Admin → Bookings**. The confirmation screen also offers a WhatsApp hand-off with the details
pre-filled. Without a database configured, nothing is stored and only the WhatsApp hand-off is offered.
It never claims an appointment is confirmed.
