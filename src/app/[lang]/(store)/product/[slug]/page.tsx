import { scriptJson } from "@/lib/safe";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { notFound } from "next/navigation";
import { categoryBySlug, comingSoon, waLink } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { localCategory, localProduct } from "@/lib/i18n/localize";
import { getProductReviews, starShares } from "@/lib/reviews";
import { alternates } from "@/lib/i18n/meta";
import { getProduct, getProducts, getRelated } from "@/lib/queries";
import { BoughtTogether, BuyBox, Gallery, ProductTabs } from "@/components/ProductDetail";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Breadcrumb, SectionHeader, Stars, WhatsAppButton } from "@/components/ui";
import { Icon } from "@/components/Icon";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

type P = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const raw = await getProduct(slug);
  // hidden products don't exist for customers: a real 404, and their name never reaches the page title
  if (!raw || !raw.active) notFound();
  const t = await getT(lang);
  const p = localProduct(raw, t);
  return { title: p.name, description: p.short, alternates: await alternates(lang, `/product/${slug}`), openGraph: { title: p.name, description: p.short, images: p.images.slice(0, 1), locale: lang, siteName: t("brand_name") }, twitter: { card: "summary_large_image", images: p.images.slice(0, 1) } };
}

export default async function ProductPage({ params }: P) {
  await getSettings();
  const { lang, slug } = await params;
  const raw = await getProduct(slug);
  if (!raw || !raw.active) notFound();
  const t = await getT(lang);
  const p = localProduct(raw, t);
  const dark = p.category === "mens-vitality" || p.slug === "vitality-kit";
  const base = categoryBySlug(p.category);
  const cat = base ? localCategory(base, t) : null;
  const related = (await getRelated(raw, 4)).map((x) => localProduct(x, t));
  // a package already holds its products, so nothing is suggested to buy with it
  const fbt = p.category === "bundles" || comingSoon(p) || p.stock <= 0 ? [] : [p, ...related.filter((x) => !comingSoon(x) && x.stock > 0).slice(0, 2)];
  // only real reviews for this product (Admin → Reviews); no made-up numbers
  const reviews = await getProductReviews(raw.id);
  const dist = starShares(reviews);
  // where this product lives in the store
  const crumbs = dark
    ? [{ href: "/mens-vitality", label: t("nav_mens_vitality") }, { label: p.name }]
    : p.category === "motherhood"
      ? [{ href: "/motherhood", label: t("motherhood_care") }, { label: p.name }]
      : [{ href: "/shop", label: t("nav_products") }, ...(cat ? [{ href: `/shop/${p.category}`, label: cat.name }] : []), { label: p.name }];

  const site = siteUrl(await getSettings());
  const abs = (u: string) => (u.startsWith("http") ? u : site + u);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short,
    image: p.images.map(abs),
    ...(reviews.length
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: reviews.length, bestRating: 5, worstRating: 1 },
          review: reviews.slice(0, 5).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 }, reviewBody: r.text, datePublished: r.createdAt.slice(0, 10) })),
        }
      : {}),
    brand: { "@type": "Brand", name: t("brand_short") },
    sku: p.slug,
    ...(comingSoon(p) ? {} : { offers: { "@type": "Offer", priceCurrency: "PKR", price: p.price, url: abs(`/${lang}/product/${p.slug}`), availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } }),
  };

  return (
    <div className={dark ? "tone-fixed mens-theme bg-ink-900 text-ink-50" : ""}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(jsonLd) }} />
      <div className="container-site pb-24 pt-8 md:pb-16">
        <Breadcrumb dark={dark} items={crumbs} />
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <div className="lg:sticky lg:top-32">
              <Gallery images={p.images} name={p.name} dark={dark} slug={p.slug} />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <BuyBox p={p} dark={dark} />
          </Reveal>
        </div>

        <section className="mt-14">
          <ProductTabs p={p} dark={dark} />
          <div className={`mt-6 flex items-start gap-3 rounded-2xl p-4 text-sm ${dark ? "bg-ink-800 text-ink-200" : "bg-ink-100 text-ink-600"}`}>
            <Icon name="shield" size={20} className={`shrink-0 ${dark ? "text-gold-500" : "text-herb-500"}`} />
            <p>{t("product_disclaimer")}</p>
          </div>
        </section>

        {fbt.length > 1 ? (
          <section className="mt-16">
            <SectionHeader dark={dark} title={t("frequently_bought_together")} />
            <BoughtTogether items={fbt.map((x) => ({ slug: x.slug, name: x.name, price: x.price, size: x.size, images: x.images }))} dark={dark} />
          </section>
        ) : null}

        <section id="reviews" className="mt-16 scroll-mt-32">
          <SectionHeader dark={dark} title={t("what_customers_say")} />
          {reviews.length ? (
            <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
              <div className={`rounded-2xl border p-6 ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
                <p className="font-display text-5xl font-bold">{p.rating.toFixed(1)}</p>
                <Stars rating={p.rating} size={18} className="mt-2" />
                <p className={`mt-1 text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>{t("based_on_n_reviews", { count: reviews.length })}</p>
                <div className="mt-5 space-y-2">
                  {dist.map((d) => (
                    <div key={d.s} className="flex items-center gap-2 text-sm">
                      <span className="w-3">{d.s}</span>
                      <Icon name="star" size={12} className="text-gold-500" fill="currentColor" />
                      <div className={`h-2 flex-1 overflow-hidden rounded-full ${dark ? "bg-ink-700" : "bg-ink-100"}`}>
                        <div className="h-full rounded-full bg-gold-500" style={{ width: `${d.pct}%` }} />
                      </div>
                      <span className={`w-9 text-end ${dark ? "text-ink-300" : "text-ink-500"}`}>{d.pct}%</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <WhatsAppButton href={waLink(t("whatsapp_review", { product: p.name }))} size="sm">
                    {t("write_a_review")}
                  </WhatsAppButton>
                </div>
              </div>
              <Stagger className="grid gap-4">
                {reviews.slice(0, 6).map((r) => (
                  <StaggerItem key={r.id} className={`rounded-2xl border p-5 ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{r.name}</span>
                      <Stars rating={r.rating} />
                    </div>
                    <p className={`mt-2 whitespace-pre-line ${dark ? "text-ink-200" : "text-ink-600"}`} dir="auto">{r.text}</p>
                    {r.city ? <p className={`mt-2 text-xs ${dark ? "text-ink-400" : "text-ink-400"}`}>{r.city}</p> : null}
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          ) : (
            <div className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6 ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
              <p className={dark ? "text-ink-200" : "text-ink-600"}>{t("no_reviews_yet")}</p>
              <WhatsAppButton href={waLink(t("whatsapp_review", { product: p.name }))} size="sm">
                {t("write_a_review")}
              </WhatsAppButton>
            </div>
          )}
        </section>

        {related.length ? (
          <section className="mt-16">
            <SectionHeader dark={dark} title={t("you_may_also_like")} />
            <Stagger className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {related.map((r) => (
                <StaggerItem key={r.slug}>
                  <ProductCard p={toCard(r)} dark={dark} />
                </StaggerItem>
              ))}
            </Stagger>
          </section>
        ) : null}
      </div>
    </div>
  );
}
