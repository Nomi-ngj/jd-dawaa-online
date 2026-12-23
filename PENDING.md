# Status (23 Dec 2026)

## Done
- Orders: stock checked on the server, one transaction per order, no duplicate orders on double click or retry, safety check script
- Urdu on phones: no sideways scrolling; language and theme buttons move into the menu
- Urdu translation complete: 1,125 of 1,125 texts (UI, products, remedies, articles, FAQs, reviews, SEO, privacy)
- SEO: sitemap.xml (both languages), robots.txt, website address + share picture settings, Admin → Search engines with Google preview, structured data with full links, favicon
- Analytics: private visit counter, sources and campaigns, visit-to-order funnel, Admin → Analytics with tracked-link maker; optional GA4 / Meta / TikTok after visitor consent
- Privacy policy page (English + Urdu), linked in the footer
- Security headers (CSP, frame, HSTS…), ESLint, CI on GitHub, translation and colour checks, database backup script
- Fixed: dark-mode cart lines were white, logo link label, product photo 1.1 MB → 20 KB

## Fixed from the test report (23 Dec)
- Free-delivery amount: banner, FAQ, shipping page and Urdu texts now read the one setting in Admin → Settings → Delivery & points (`{free_over}`, `{fee}`)
- Reviews: no more made-up reviews or star numbers. Stars, ratings and Google rating data come only from real reviews added in Admin → Reviews; products without reviews show "no reviews yet"
- Quantity number visible on dark Men's Vitality pages
- Admin shows a warning while the live site's address is still localhost

## Fixed from the admin test report (23 Dec)
- Hidden products (and any missing product, article, remedy, category or page) answer with a real 404; their names no longer reach the page title
- Share picture on every page (and Twitter/X cards)
- Admin on phones: Sign out in the top bar; Products and Customers as cards; product search, category and hidden/low-stock filters
- Visitors chart with dates and numbers; Analytics explains that your own admin visits aren't counted
- Product form labels linked for screen readers; number boxes select on focus (no "0500")
- Email log hides sign-in codes once a real email service is connected
- (Fixed earlier the same day) delivery amount from one setting; ratings only from real reviews

## Everything from admin (23 Dec)
- New in Admin: Articles, Remedies, Questions (add / edit / hide / delete), Catalog tab (categories, health concerns, cities, payment methods), Pages & pictures tab (page pictures with upload, About numbers, hakeem photo, featured product), Shop name
- Every new item appears in Translations automatically; cities and payment names translatable; emails go out in the visitor's language with the shop's name and colours
- Footer and policy texts list only the payment methods switched on; a switched-off method can't be ordered
- Picture uploads checked by their real content, not just the file name

## Delivery charge per city (23 Dec)
- Each city can have its own delivery charge (Admin → Settings → Delivery, payment & points); checkout updates the charge and total as soon as the city is chosen, and the order is charged the same on the server

## Owner settings still needed (from the admin report)
- Email: Admin → Email: add the Resend key (or SMTP) and empty "Testing: send every email to", otherwise customers can't create accounts
- Website address in Admin → Search engines
- Real stock numbers for each product (all show 100)

## Pending / owner decisions
0. Add real customer reviews in Admin → Reviews (ask customers first; a first name and city is enough)
1. Set the real website address in Admin → Search engines once the domain is live, then add the site to Google Search Console and submit /sitemap.xml
2. Next.js 16 upgrade (security fix) as a separate step
3. Choose hosting (VPS, or Turso + image store for serverless) and set up error monitoring + scheduled backups there
4. Optional: lighter animations on phones for a better mobile speed score
5. Optional: GA4 / Meta / TikTok ids in Admin → Analytics if ads will run

## Online payments (JazzCash, Easypaisa, bank transfer)
- Customers see the account at checkout, can upload a payment screenshot (or send it later from their order page).
- Screenshots are private: stored in data/payment-proofs/ (not in git, not public), opened only by signed-in admins.
- Admin → Orders → order: "Payment received" (Pending order becomes Confirmed) or "Not received".
- Owner to do: Admin → Settings → Delivery, payment & points → Payment methods: fill the account titles and the bank name.
- Back up data/payment-proofs/ together with data/jd.db.

## Security (tested 23 Dec 2026)
- `npm run check:security` attacks a local copy; GitHub runs it on every push.
- Still open: Next.js 16 upgrade (npm audit reports PostCSS inside Next 15; it only reads our own CSS at build time) and a stricter script policy (CSP nonces instead of 'unsafe-inline').
- Limits on repeated attempts are kept in memory: a restart resets them, and several server processes would count separately.
- `data/jd.db` holds the email keys: keep backups private.

## UI refresh (24 Dec 2026)
- Home "Our best sellers" shows products switched on as Best seller in Admin → Products: 4, or 8 when eight or more are on.
- Suggestions never mix men's vitality products with other products; packages suggest nothing to buy with them.
- Some products share one picture and need their own photo: Malkangni + Coriander, Castor + Clove, Taramira + Kesudraz, Flaxseed + Pure Oils Collection, King Power Majoon + Vitality Kit.
