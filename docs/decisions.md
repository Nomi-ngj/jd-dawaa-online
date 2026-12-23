# Decisions

Short notes on choices that shape the code: why, what else was possible, and the cost.

## Orders are written one at a time, inside one transaction (Dec 2026)
**Why:** stock and loyalty points must never be spent twice, and a half-written order (order saved, stock not reduced) must be impossible.
**How:** `createOrder` queues orders in the running server and writes order, stock, points and history in one database transaction. Each checkout sends a random key; the same key again returns the first order (double click, network retry).
**Trade-off:** the queue lives in one server process. If the site ever runs on several servers at once, the unique key in the database still blocks duplicates, but stock checks would need the database to lock rows (move to Postgres or a single writer).

## Own visit counter, outside trackers only after consent (Dec 2026)
**Why:** the owner needs to know where orders come from without storing personal data or showing a cookie pop-up to everyone.
**How:** `/api/t` stores a random browser id, page, source/campaign and money values. No IP, names or browser details. Bots and signed-in admins are skipped. GA4 / Meta / TikTok load only if their ids are set and the visitor allows them.
**Trade-off:** counts are a bit lower than reality (blocked scripts, bots filtered, people who clear storage count twice).

## Language in the URL (`/en`, `/ur`) (Dec 2026)
**Why:** each language gets its own address for Google and sharing; pages stay cacheable.
**Trade-off:** every store page lives under `src/app/[lang]`; old links are redirected by `src/middleware.ts`.

## Translations cached with the Urdu file's size in the cache key (Dec 2026)
**Why:** a new `ur.json` was hidden by the old cache until it expired.
**Trade-off:** any change to `ur.json` makes the first visit after deploy a little slower while the cache refills.

## Content Security Policy allows inline scripts (Dec 2026)
**Why:** Next.js and the theme script need small inline scripts; nonces would make every page dynamic and lose caching.
**Trade-off:** weaker protection against injected scripts than a nonce-based policy. Sources are still limited to this site and the three tracker domains.

## Stars and ratings only from real reviews (Dec 2026)
**Why:** the starting product list had typed-in ratings and the same three reviews on every product; that misleads customers and Google.
**How:** a `reviews` table filled from Admin → Reviews; each product's `rating` and `reviews` are recomputed from it (on every change and at start-up) and can no longer be typed in.
**Trade-off:** the site shows no stars until real reviews are added. Customers send reviews on WhatsApp; there is no public review form yet (it would need spam protection and moderation).

## Amounts in texts are placeholders (Dec 2026)
**Why:** "Rs. 2,000" typed into the banner and FAQ drifted from the real free-delivery setting.
**How:** any text can use `{free_over}` and `{fee}`; `makeT` fills them from the store settings everywhere.

## SQLite waits instead of failing, in WAL mode (Dec 2026)
**Why:** `next build` runs one worker per CPU core; on an 8-core Mac they opened `data/jd.db` together and start-up writes failed with "database is locked" ("Failed to collect page data").
**How:** `busy_timeout` 20 s, WAL journal, start-up retries on a busy database, and start-up only writes when something is missing (Urdu texts, review counts).
**Trade-off:** the database is now three files (`jd.db`, `jd.db-wal`, `jd.db-shm`). Copy them together, or better use `npm run backup`, which makes one consistent file.

## Everything editable in admin, in two places (Dec 2026)
**Why:** the owner must be able to change any text, list, picture or number without a developer, in every language.
**How:** small lists the browser needs (categories, health concerns, cities, payment methods, page pictures, numbers, shop name) live in the site settings; longer content (articles, remedies, questions) lives in the `content` table and only reaches the browser on its own page. Starting content is copied in on first run (`src/lib/seed-content.ts`). Every item added in admin creates its translation keys automatically.
**Trade-off:** translation keys of article parts and remedy facts follow their position; after reordering, the owner should re-check those translations. New or removed addresses can take up to 30 seconds to switch between 404 and live (the middleware's list); a newly published page is checked again at once.

# Tech debt (found, not fixed yet)

- **Next.js 15.5.31 has 2 reported security issues** (postcss in Next, moderate + high). The fix is Next 16, a major upgrade: do it as its own step with a full test.
- **Mobile speed score (Lighthouse ~88):** the page shows in ~0.4 s on a fast connection, but on slow 4G the JavaScript (Framer Motion, Lenis smooth scroll) delays the "largest paint" estimate to ~3.8 s. Lighter motion on phones would help.
- **Hosting:** SQLite file + uploads on disk need a VPS / Node host. For serverless hosting use Turso (`DATABASE_URL`) and an image store.
- **No error monitoring** on the live site yet (e.g. Sentry or the host's logs + alerts).
- **City names** in the checkout and consult forms are shown in English in every language.
- **Blog posts, FAQs, remedies** live in code (`src/lib/content.ts`, `src/lib/catalog.ts`); their texts are translatable in Admin, but adding a new one needs a developer.
