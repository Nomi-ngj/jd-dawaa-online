# JD Dawaa Online

E-commerce website for JD Dawaa Online — herbal oils, Unani syrups and hakeemi remedies.

Built with **Next.js 15 (App Router)**, **Tailwind CSS v4**, **Framer Motion**, and a **SQLite / libSQL** database.

## Run it on your computer

1. Install Node.js 20 or newer.
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open http://localhost:3000 — the store.
4. Open http://localhost:3000/admin — the admin panel. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the `.env` file.

The database (`data/jd.db`) is created automatically on first run and filled with the starting product list.

## Settings (`.env`)

| Key | What it does |
| --- | --- |
| `DATABASE_URL` | `file:./data/jd.db` for local. For hosting, use a Turso database URL (`libsql://…`). |
| `DATABASE_AUTH_TOKEN` | Turso token (only for hosted database). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin panel login. **Change the password before going live.** |
| `SESSION_SECRET` | Long random string that signs admin sessions (32+ characters). |
| `NEXT_PUBLIC_WHATSAPP` | WhatsApp number in international format (923458943580). |
| `NEXT_PUBLIC_SITE_URL` | Your live website address. |

See `.env.example` for a template.

## What's inside

**Store:** Home, Shop + categories with animated filters, Product pages (gallery zoom, size options, tabs, reviews), Cart drawer, Cart, Checkout (COD / JazzCash / Easypaisa / Bank), Order confirmation with "Send on WhatsApp", Track Order, Wishlist, Men's Vitality (discreet dark section), Consult a Hakeem, Remedies by concern, Blog, About, Contact, FAQ, Shipping & Returns, 404.

**Admin (`/admin`):** Dashboard stats, Orders (filter, search, change status, courier + tracking number, WhatsApp the customer), Products (add / edit / delete, upload images, prices, size options, stock, featured, show/hide), Consultation requests, Contact messages & WhatsApp subscribers.

**Motion:** page transitions, scroll reveals with staggered cards, hero parallax, animated Add-to-Cart (thumbnail flies to the cart), wishlist heart burst, gliding nav underline, animated mega menu, filter chip sweeps with grid re-layout, gallery crossfade + hover zoom, sliding tab indicator, rolling prices and totals, skeleton loaders, toasts. All motion respects the "reduce motion" system setting.

## Project layout

```
src/app/(store)/     customer pages
src/app/admin/       admin panel + server actions
src/app/api/         orders, consultations, messages, search, tracking
src/components/      UI components (header, cards, cart, motion helpers…)
src/lib/             database, queries, catalog settings, content, validation
data/                SQLite database + uploaded images (not committed)
public/images/       product and site images
```

Products, prices and stock are edited in the admin panel. Blog posts, FAQs, concern pages and testimonials live in `src/lib/content.ts` and `src/lib/catalog.ts`.

## Going live — notes

- **Prices are placeholders.** Update every product price in Admin → Products.
- **Hosting:** a VPS or any Node host works as-is (`npm run build && npm start`). On Vercel, the local SQLite file and image uploads won't persist — use a Turso database (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`) and add images to `public/images/` instead of uploading.
- **Online card payments** are not connected yet; JazzCash / Easypaisa / Bank are handled manually over WhatsApp.
- Product images from Stitch are AI-generated placeholders (512px). Replace them with real product photos when available.
