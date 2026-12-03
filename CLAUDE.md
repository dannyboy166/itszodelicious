@AGENTS.md

# It's Zo Delicious — website

Marketing site for **It's Zo Delicious**, a home cupcake & cake business on Sydney's
Northern Beaches (baker: Zoe). Mostly a static marketing site, plus a small
password-protected **bookings admin** (`/admin`) backed by Vercel Blob — see "Admin" below.

## Stack

- **Next.js 16.2.9** (App Router, Turbopack) — ⚠️ see `AGENTS.md`, this is not the Next.js
  in your training data. Check `node_modules/next/dist/docs/` before using unfamiliar APIs.
- **React 19**, **TypeScript**, **Tailwind CSS v4** (config-less; tokens in `globals.css`).
- Fonts via `next/font/google`: Poppins (sans), Great Vibes (`font-script`), Playfair (`font-serif`).
- Deployed on **Vercel** (project `website`, org `dans-projects-0a00716c`). Domain
  `itszodelicious.com.au` via GoDaddy DNS (apex A → `76.76.21.21`, `www` CNAME → `cname.vercel-dns.com`).

## Commands

```bash
npm run dev      # local dev (localhost:3000)
npm run build    # production build — ALWAYS run before deploying; it catches
                 # client/server boundary errors that dev does not
npm run start    # serve the production build
npm run lint     # eslint
```

## Structure

```
src/app/
  layout.tsx        # root: fonts, site-wide <metadata>, Bakery JSON-LD, Nav + Footer
  page.tsx          # homepage: hero, featured "Our Treats" grid, why-us, Instagram, CTA
  gallery/          # page.tsx (server, metadata) → GalleryClient.tsx (filterable grid + lightbox)
  faq/              # page.tsx (server, FAQPage JSON-LD) → FaqClient.tsx; data in faqs.ts
  order/            # page.tsx (server, metadata) → OrderClient.tsx (order form)
  enquire/          # page.tsx (server, metadata) → EnquireClient.tsx (contact form)
  about/            # server component
  pricing/          # server component
  sitemap.ts        # generates /sitemap.xml
  robots.ts         # generates /robots.txt
src/components/     # Navigation.tsx, Footer.tsx, AvailabilityDatePicker.tsx
public/images/
  hero/             # hero-cupcake-box.jpg (illustrated hero), hero-cupcakes.jpg (photo)
  featured/         # square cards for the homepage "Our Treats" grid
  gallery/          # gallery photos (real product shots)
  logo/             # logo-square.png, logo-horizontal.png
```

## Conventions

- **Client pages need a server wrapper for SEO.** A `"use client"` page cannot `export metadata`.
  Pattern: interactive UI in `XxxClient.tsx`, thin server `page.tsx` that exports `metadata`
  and renders `<XxxClient />`. **Never import a named export from a `"use client"` file into a
  server component** — it fails at build (`x.map is not a function`). Put shared data in a plain
  `.ts` module (see `faq/faqs.ts`) and import it in both.
- **Images:** use `next/image` (`<Image>`) always — it auto-serves WebP and resizes per device,
  so raw JPEGs in `public/` are fine; no manual WebP/optimisation step needed. Give every image a
  descriptive `alt`. Featured grid = square (`aspect-square`); hero = landscape (`aspect-[3/2]`).
- **Colours** (Tailwind tokens, defined in `src/app/globals.css`):
  `primary`/`primary-dark` (pink), `light-pink`, `cream`, `gold`/`gold-dark`, `dark`.
- **Forms** (order + enquire) submit via `sendForm()` in `src/lib/sendForm.ts` → our own
  **`POST /api/contact`** (`src/app/api/contact/route.ts`), which emails Zoe via the **Resend** REST
  API (from `website@`, Reply-To = customer, inspiration photo attached) and sends the customer a
  confirmation from `hello@`. Subjects/confirmation text are fixed server-side; honeypot `_honey`
  checked server-side. Env: **`RESEND_API_KEY`** (Production; sending-only key scoped to
  `itszodelicious.com.au`, in Daniel's Resend Pro account; domain verified via GoDaddy DNS
  `resend._domainkey` TXT + `send`/`rsend` CNAMEs — Resend *receiving* is OFF, Zoho handles mail).
  Photos >1.5MB are downscaled in the browser (Vercel 4.5MB body limit).
  **Fallback:** if `/api/contact` returns non-2xx (e.g. 503 when the key is missing) the client
  posts to FormSubmit (`formsubmit.co/ajax/hello@…`), so the forms keep FormSubmit's hidden fields.
  FormSubmit answers 200 + `success:"false"` when unactivated — always check `success`, never just
  `res.ok`. FormSubmit is slow (60–80s in Dec 2026); Resend responds in ~1s.
- **One host:** `next.config.ts` 308-redirects `www.` → apex (www used to be served separately,
  which split SEO and made FormSubmit need re-activation).
- Contact email is `hello@itszodelicious.com.au`; Instagram `@itszodelicious`; phone `0451 997 323`.

## Admin (bookings calendar)

- **`/admin`** — password-protected calendar of bookings. Login sets an httpOnly HMAC
  cookie keyed by env var **`ADMIN_PASSWORD`** (set in all Vercel envs). `noindex` +
  robots-disallowed. Zoe views/adds/edits/deletes bookings by tapping a calendar day.
- **Storage:** **PRIVATE** Vercel Blob store `zobookings-priv`, ONE blob per booking at
  `bookings/<id>.json` (not one shared file — that had a concurrent-write race). Blobs are
  private (hold customer PII); reads go through the authenticated `get(path, {access:"private"})`
  API, NOT public URLs — raw blob URLs return 403 to anon. Writes cap field length (1000) and
  details rows (20). `@vercel/blob`; `BLOB_READ_WRITE_TOKEN` auto-set by the store link. Data
  layer: `src/lib/bookings.ts`. Auth: `src/lib/auth.ts`. NOTE: Blob `list()` has brief
  read-after-write lag — the admin UI updates local state optimistically to compensate; don't
  reintroduce a blind re-list-after-write. Private stores need Vercel CLI ≥59 to create
  (`vercel blob create-store <name> --access private`).
- **Routes:** `POST /api/bookings` is **public** (order form auto-save + manual add);
  `GET/PATCH/DELETE` require auth. `POST/DELETE /api/admin/login` log in/out.
- **Order form auto-save:** `OrderClient.tsx` POSTs each order to `/api/bookings` after the
  FormSubmit email succeeds — best-effort/non-blocking, email stays the source of truth.
- **Availability (fully booked / limited days):** Zoe marks date ranges via "Block out dates"
  (or "Change" on a selected day) in `/admin`. Stored as ONE private blob `availability.json`
  (date → `{status: "full"|"limited", note?}`; admin-only writer, no PII; past dates pruned on
  write). `GET /api/availability` is **public**, `PUT` is admin-only. The order form's pickup
  date uses `src/components/AvailabilityDatePicker.tsx`: fully-booked days can't be picked,
  limited days are flagged, and Zoe's custom note is shown. Data layer: `src/lib/availability.ts`.
- **No online payments.** Bookings are quote-requests; payment is arranged manually.

## SEO

Root `layout.tsx` sets `metadataBase`, Open Graph, Twitter cards, robots, and Bakery
LocalBusiness JSON-LD. Each route sets its own `title`/`description`/canonical via `metadata`.
`/faq` emits FAQPage JSON-LD from `faq/faqs.ts`. `sitemap.ts` + `robots.ts` cover crawling.
When adding a route, add it to `sitemap.ts` and give its `page.tsx` a `metadata` export.

## Gotchas

- After editing images or page data, run `npm run build` — the production build is the only
  thing that surfaces client/server boundary and metadata-collection errors.
- Gallery categories are a union type in `GalleryClient.tsx`; add new ones to both the
  `Category` type and the `categories` array, and tag images accordingly.
