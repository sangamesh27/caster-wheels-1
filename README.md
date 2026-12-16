# Apex Caster Industries website (placeholder brand)

Astro 7 + React islands + Tailwind v4. The Astro site is fully static; the only server code is the RFQ endpoint, a Netlify Function in `netlify/functions/rfq.mts` served at `/api/rfq`.

## Commands

| Command | What it does |
|---|---|
| `npm run build:catalog` | Reads `Caster_Wheels_Catalog*.csv` (recommended: Google Sheets → File → Download → CSV on the **All Models** tab) or `.xlsx` (needs an **All Models** sheet) from the project root or `/data` → writes `src/data/catalog.json` + `src/types/catalog.ts`. Stops with an error on missing columns, duplicate Model Nos or unknown wheel materials. |
| `npm run dev` | Dev server |
| `npm run build` | Type check (`astro check`) + production build |
| `npx netlify dev` | Run the site locally **with** the `/api/rfq` function (plain `npm run dev` has no API, so forms show an error) |

> The committed catalogue is **sample data** (a yellow PREVIEW banner shows on every page). Run `npm run build:catalog` with the real spreadsheet before launch. The banner disappears automatically.

## Where to edit

| What | File |
|---|---|
| Brand name, phone, WhatsApp, emails, address, GSTIN, default theme | `src/config/siteConfig.ts` |
| Product photos | `src/config/productImages.ts` + `public/images/products/README.md` |
| Wheel material hardness / temperature / floor data | `MATERIALS` in `scripts/build-catalog.mjs`, then re-run `build:catalog` |
| Series grouping rules | `seriesKeyFor()` in `scripts/build-catalog.mjs` |
| Home page series cards, specialty products | `src/data/catalog.ts` |
| Industries, construction notes | `src/data/content.ts` |
| Theme colours | `src/styles/global.css` |
| Brochure PDF | put it at `public/brochure/product-catalog.pdf` |
| Production domain | `site` in `astro.config.mjs` |

## RFQ delivery

Copy `.env.example` to `.env` and set one of `RESEND_API_KEY`, `SMTP_HOST` (also `npm i nodemailer`) or `RFQ_WEBHOOK_URL`. With none set, submissions are logged to the server console (mock mode) and the buyer still sees a reference number.

## Hosting

Deployed on **Netlify** via `netlify.toml`: Netlify runs `npm run build`, publishes `dist/`, and deploys `netlify/functions/rfq.mts` as the `/api/rfq` endpoint. Set the RFQ env vars under Site configuration → Environment variables.

No Astro server adapter is used, so the site can also be hosted as plain static files anywhere; only the RFQ endpoint is Netlify-specific.

GitHub Pages is **not** used: it can't run `/api/rfq`, and its default branch deploy runs Jekyll on the source files, which fails on `.astro` front matter. Keep Pages disabled for this repo.
