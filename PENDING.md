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

## Pending / owner decisions
0. Add real customer reviews in Admin → Reviews (ask customers first; a first name and city is enough)
1. Set the real website address in Admin → Search engines once the domain is live, then add the site to Google Search Console and submit /sitemap.xml
2. Next.js 16 upgrade (security fix) as a separate step
3. Choose hosting (VPS, or Turso + image store for serverless) and set up error monitoring + scheduled backups there
4. Optional: lighter animations on phones for a better mobile speed score
5. Optional: GA4 / Meta / TikTok ids in Admin → Analytics if ads will run
