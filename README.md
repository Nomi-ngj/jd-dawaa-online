# Jadeed Dawaa

E-commerce website for Jadeed Dawaa — herbal oils, Unani syrups and hakeemi remedies.

Built with **Next.js 15 (App Router)**, **Tailwind CSS v4**, **Framer Motion**, and a **SQLite / libSQL** database.

## Run it on your computer

1. Install Node.js 20 or newer.
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:3000 — the store.
4. Open http://localhost:3000/admin — the admin panel. Create the login once with `npm run admin:reset`.

The database (`data/jd.db`) is created automatically on first run and filled with the starting product list.

## Settings (`.env`)

| Key | What it does |
| --- | --- |
| `DATABASE_URL` | `file:./data/jd.db` for local. For hosting, use a Turso database URL (`libsql://…`). |
| `DATABASE_AUTH_TOKEN` | Turso token (only for hosted database). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Optional, first start only: creates the admin account. Delete them after signing in once. |

Everything else is in the database and changed in the admin panel: sign-in email and password (**Account & security**), email service keys (**Email**), website address (**Search engines**), WhatsApp number (**Appearance & Settings**). The session key is made by the shop itself. Old `.env` values for these are copied into the database once.

**Backups hold secrets.** `data/jd.db` contains the email keys and session key, so keep backups private.

**First admin, or lost password:** run `npm run admin:reset` on the computer that runs the shop. This also turns the authenticator app off, for a lost phone without backup codes.

**Cloudflare Tunnel or nginx on the same computer** works on its own. Only a proxy on another computer needs a choice in Admin → Account & security.

**Security check:** `npm run check:security` attacks a local copy (GitHub runs it on every push).

See `.env.example` for a template.

## What's inside

**Store:** Home, Shop + categories with animated filters, Product pages (gallery zoom, size options, tabs, reviews), Cart drawer, Cart, Checkout (COD / JazzCash / Easypaisa / Bank), Order confirmation with "Send on WhatsApp", Track Order, Wishlist, Men's Vitality (discreet dark section), Consult a Hakeem, Remedies by concern, Blog, About, Contact, FAQ, Shipping & Returns, 404.

**Admin (`/admin`):** Dashboard stats, Orders (filter, search, change status, courier + tracking number, WhatsApp the customer), Products (add / edit / delete, upload images, prices, size options, stock, featured, show/hide), Consultation requests, Contact messages & WhatsApp subscribers.

**Motion:** page transitions, scroll reveals with staggered cards, hero parallax, animated Add-to-Cart (thumbnail flies to the cart), wishlist heart burst, gliding nav underline, animated mega menu, filter chip sweeps with grid re-layout, gallery crossfade + hover zoom, sliding tab indicator, rolling prices and totals, skeleton loaders, toasts. All motion respects the "reduce motion" system setting.

## Project layout

```
src/app/[lang]/(store)/  customer pages, one copy per language (/en/…, /ur/…)
src/app/admin/       admin panel + server actions
src/app/api/         orders, consultations, messages, search, tracking, t (visit counter)
src/lib/i18n/        languages, translation keys, Urdu file (ur.json)
scripts/             checks, backup, translation key generator
src/components/      UI components (header, cards, cart, motion helpers…)
src/lib/             database, queries, catalog settings, content, validation
data/                SQLite database + uploaded images (not committed)
public/images/       product and site images
```

Products, prices and stock are edited in the admin panel. Blog posts, FAQs, concern pages and testimonials live in `src/lib/content.ts` and `src/lib/catalog.ts`.

## Checks

| Command | What it proves |
| --- | --- |
| `npm run check` | Types, lint, every UI text has an Urdu translation with the same `{placeholders}`, and no storefront component uses a fixed colour. |
| `npm run check:orders -- http://localhost:3000` | With the site running locally: orders are priced on the server, stock can't go below zero, a repeated request makes one order, bad input is refused. Cleans up after itself. |
| `npm run backup` | Safe copy of the database into `backups/` (keeps 30). `npm run backup -- --check backups/FILE.db` opens a backup and counts its rows. |

GitHub runs the first two on every push (`.github/workflows/ci.yml`).

## How to change things

- **A colour or font:** Admin → Appearance & Settings → Look. Every page uses the theme colours, nothing else.
- **Shop name, logo letters:** Admin → Appearance & Settings → Contact → Shop name.
- **Categories, health concerns:** Admin → Appearance & Settings → Catalog.
- **Payment methods:** Admin → Appearance & Settings → Delivery, payment & points.
- **Delivery charge per city:** Admin → Appearance & Settings → Delivery, payment & points → Cities and delivery charges (empty = the standard charge; the free-delivery limit applies to every city).
- **Page pictures, About numbers, hakeem photo, Men's Vitality featured product:** Admin → Appearance & Settings → Pages & pictures.
- **Articles, remedies, questions page:** Admin → Articles / Remedies / Questions (add, edit, hide, delete).
- **Reviews and star ratings:** Admin → Reviews (real reviews only).
- **A phone number, address, delivery fee or WhatsApp message:** Admin → Appearance & Settings.
- **A word on the site (any language):** Admin → Translations → pick the language → find the key → save. Anything added in admin (a category, article, city…) shows up there by itself, ready to translate.
- **Amounts inside texts:** write `{free_over}`, `{fee}` or `{payment_methods}`; they are filled from the settings in every language.
- **Add a language:** Admin → Languages → Add, download the English JSON, translate it, import it, turn the language on when it reaches 100%.
- **Search titles and descriptions:** Admin → Search engines. Set the website address there once the site is live.
- **A new UI text in code:** add the key to `scripts/i18n/ui/<group>.json` and to `src/lib/i18n/ur.json`, run `npm run i18n:ui`, use `t("key")`.
- **A new page:** create `src/app/[lang]/(store)/<name>/page.tsx` with `generateMetadata` → `seoMeta(lang, "<id>", "/<name>")`, add the id to `src/lib/i18n/seo-pages.ts`, and the path to `src/app/sitemap.ts`.
- **Tracking ads and posts:** Admin → Analytics → Make a tracked link. Google Analytics / Meta / TikTok ids are optional, on the same page.

Decisions and known trade-offs are in `docs/decisions.md`.

## Going live — notes

- **Back up before every update:** `npm run backup`. To restore: stop the site, delete `data/jd.db-wal` and `data/jd.db-shm` if present, copy the backup over `data/jd.db`, start again.
- **Prices are placeholders.** Update every product price in Admin → Products.
- **Hosting:** a VPS or any Node host works as-is (`npm run build && npm start`). On Vercel, the local SQLite file and image uploads won't persist — use a Turso database (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`) and add images to `public/images/` instead of uploading.
- **Online card payments** are not connected yet; JazzCash / Easypaisa / Bank are handled manually over WhatsApp.
- Product images from Stitch are AI-generated placeholders (512px). Replace them with real product photos when available.

## How changes go live

1. Every task gets its own branch, made from `main`.
2. The work is done, checked and pushed on that branch.
3. The owner sees it first (screenshots of a local copy).
4. Merging into `main` is the release. When every check is green, GitHub moves the branch `live` to that commit; the server looks at `live` every 3 minutes and updates itself (`server/jd-autoupdate`). Never push to `live` by hand. To undo a release, revert the commit on `main`.
5. Once ads are running and real orders come in: release at quiet hours, and only after the owner says yes. `jd-deploy` makes a backup first and puts the old version back if the new one doesn't answer.
