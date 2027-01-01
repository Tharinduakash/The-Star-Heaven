# Admin panel - setup & security

The admin panel lives at **`/admin`**. The salon owner can sign in there to edit every
section of the website and manage booking requests. It has a single owner account,
protected by a password **and** an authenticator-app code.

## What you can manage

| Admin page | Controls |
| --- | --- |
| Dashboard | New booking requests, booking counts, when each section was last saved |
| Bookings | Every booking request: client details, status, private notes, delete, clean-up of old data |
| Settings | Salon name, logos, tagline, contact details, WhatsApp, Google Map, socials, opening hours, booking rules, page figures, placeholder tags |
| Hero | Headline lines, text, buttons, photos, badge, scrolling band |
| Our Story | Story text, quote, promises, collage photos |
| Section headings | Title / gold words / intro of every section |
| Services · Gallery · Experts · Before & after · Packages · Reviews · FAQ | Add, edit, reorder and remove items, with photo upload |
| Security | Change password, signed-in devices, recent activity log |

Saving a section updates the public website straight away.

### Client reviews

Clients write a review with the "Write a review" button, or from a link ending in `/#leave-review`. They can add one photo of
their hair before and up to three of the final look. Nothing is public until you open **Client reviews** and press
**Approve and publish**. "Take off the website" hides a review again; deleting also removes its photos for good.
Use **Download** under a photo (or **Download all**) to save it to your device as a JPG.
Approved reviews with a before photo and a final-look photo also appear in Before & After.
Sample reviews disappear as soon as there is a real one.

### One owner, or a team

With one person under **Our experts**, the site shows a full introduction and the booking form skips the stylist step.
Add a second person and the team grid and the "choose your stylist" step come back by themselves.

## One-time setup on Vercel

1. **Database.** In Vercel go to **Storage → Create → Neon (Postgres)** and connect it to this project.
   That adds `DATABASE_URL` to the project. Use the pooled connection string.
2. **Image storage.** Nothing to set up. Photos uploaded in the admin panel are converted to WebP and stored in the
   same database, at several sizes. They are served from `/media/…`.
3. **Encryption key.** Run `npm run keygen` on your computer. Add the printed `DATA_ENCRYPTION_KEY` in
   **Settings → Environment Variables**, for Production, Preview and Development.
   Keep a copy in a password manager. **If this key is lost, saved booking details can't be decrypted.**
4. **Local copy of the settings.** Run `vercel env pull .env.local` (or copy the two values into `.env.local`).
   That file is git-ignored. Never commit it.
5. **Create the tables and starter content** from your computer:
   ```bash
   npm run db:migrate
   npm run db:seed        # copies the current website content into the database
   ```
6. **Create the owner account:**
   ```bash
   npm run admin:create
   ```
   - Enter the owner's email and a password: at least 12 characters, mixing upper/lower case, numbers or symbols.
   - Scan the QR code with **Google Authenticator**, **Microsoft Authenticator** or **1Password**.
   - Write down the **10 recovery codes** and keep them offline. Each works once if the phone is lost.
   - Type the 6-digit code from the app to confirm.
7. Redeploy, then sign in at `https://<your-domain>/admin/login`.

## Signing in

Email + password + the 6-digit code from the authenticator app. If the phone is lost,
put a recovery code (e.g. `K7QD-2MZX`) in the code box instead.

## How the data is protected

- **Owner only.** There is no sign-up page; only `npm run admin:create` can create the account, and it allows just one.
- **Two-factor sign-in, always on.** A stolen password alone can't get in. Codes can't be reused.
- **Brute-force protection.** 5 wrong attempts lock the account for 15 minutes, doubling each time after that.
  Each network address is limited to 10 attempts per 15 minutes. Limits hold across all servers.
- **Sessions.** A random 256-bit token is kept in a `__Host-` cookie that is HttpOnly, Secure and SameSite=Strict,
  so page scripts can't read it. Only a hash of it is stored. A session ends after 60 idle minutes or 12 hours,
  on sign-out, and on a password change.
- **Server-side checks everywhere.** Every admin page, save, upload and booking action re-checks the session
  against the database. Hiding a button is never the only protection.
- **Client data encrypted at rest.** Booking names, phone numbers, emails and notes, plus your private notes, are
  stored AES-256-GCM encrypted. A copy of the database alone reveals nothing personal.
  IP addresses are only stored as keyed hashes.
- **Strict input checks.** Every field has a type and length limit. Images must really be JPG/PNG/WebP/AVIF/GIF
  (checked from the file contents), up to 5 MB. SVG is refused. Links must be `https://`.
- **Public booking form.** Same-site requests only, 5 requests per 15 minutes per network, field validation,
  and service/stylist/date checks.
- **Browser protections.** Content-Security-Policy, HSTS, no framing (clickjacking), no-referrer for the admin,
  admin pages are never cached or indexed by search engines.
- **Audit log.** Sign-ins, failures, saves, uploads and booking changes are listed on the Security page.
- **Data minimisation.** Bookings → "Delete old client data" permanently removes finished bookings.

## Emergencies

| Problem | Fix (run on your computer with `.env.local` in place) |
| --- | --- |
| Locked out after wrong attempts | `npm run admin:unlock` |
| Lost phone / need a new authenticator or recovery codes | `npm run admin:reset-2fa` (signs out every device) |
| Think someone else signed in | Change the password on the Security page (signs out everywhere), then `npm run admin:reset-2fa` |

## Good practice for the owner

- Use a unique password (a password manager helps) and keep the recovery codes offline.
- Only sign in on your own devices, and use **Sign out** on shared ones.
- Don't copy client details into other apps or chats you don't control.
- Check **Security → Recent activity** now and then.
- Delete old finished bookings regularly (Bookings → Delete old client data).
- Keep the Vercel account itself protected with two-factor login. Anyone with access to the Vercel
  project's environment variables can reach the database.
