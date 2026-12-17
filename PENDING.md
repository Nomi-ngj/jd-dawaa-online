# Status (17 Dec 2026)

## Done in this push
- URLs per language: /en/... and /ur/... (old links redirect automatically)
- Language switcher in header; Urdu shows right-to-left with Nastaliq font
- Breadcrumbs fixed: only real section paths (Products › Category, Remedies › …); removed from Men's Vitality / Motherhood
- Every storefront text uses English snake_case keys (e.g. the_complete_package) – 1,102 keys
- Admin → Languages: add / edit / delete a language, set default, turn on/off (on only at 100%), import JSON
- Admin → Translations: per language, groups, "Missing" filter, search, edit and save, Download JSON (all or only missing), Import JSON (replaces those keys)
- Products, categories, remedies, journal, FAQs, reviews, settings texts and WhatsApp messages are all translatable
- SEO basics: per-page title/description/keywords keys (seo_*), canonical + hreflang, Product / Article / FAQ structured data
- Orders work in any language (variant picked by index, not by name)

## Pending
1. Urdu translations: 509 of 1,102 done (all general UI, cart, checkout, account, consult, men's page, most of motherhood). Still missing: rest of motherhood/policy/404 texts, products, remedies (concerns), journal posts, FAQs, reviews, SEO texts. Missing ones show English for now.
2. Full website test in /en and /ur (desktop + mobile, light/dark, RTL layout, checkout, admin import/export) and fixes
3. SEO: admin "Search engines" page, share image, site URL setting, sitemap.xml with all languages, robots.txt
4. Analytics: visit/add-to-cart/checkout/order tracking (no personal data), UTM/source tracking, optional GA4 / Meta / TikTok ids, admin Analytics page with UTM link builder
