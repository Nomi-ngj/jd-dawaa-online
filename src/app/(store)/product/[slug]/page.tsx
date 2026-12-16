import { getSettings } from "@/lib/settings";
import { notFound } from "next/navigation";
import { categoryBySlug } from "@/lib/catalog";
import { getProduct, getProducts, getRelated } from "@/lib/queries";
import { TESTIMONIALS } from "@/lib/content";
import { BoughtTogether, BuyBox, Gallery, ProductTabs } from "@/components/ProductDetail";
import { ProductCard } from "@/components/ProductCard";
import { toCard } from "@/lib/shop";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Breadcrumb, SectionHeader, Stars, WhatsAppButton } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { waMsg } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Product not found" };
  return { title: p.name, description: p.short, openGraph: { images: p.images.slice(0, 1) } };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await getSettings();
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p || !p.active) notFound();
  const dark = p.category === "mens-vitality" || p.slug === "vitality-kit";
  const cat = categoryBySlug(p.category);
  const related = await getRelated(p, 4);
  const fbt = [p, ...(await getProducts({ category: p.category })).filter((x) => x.slug !== p.slug).slice(0, 2)];
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, pct: s === 5 ? 78 : s === 4 ? 15 : s === 3 ? 5 : s === 2 ? 1 : 1 }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short,
    image: p.images,
    aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews },
    offers: { "@type": "Offer", priceCurrency: "PKR", price: p.price, availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };

  return (
    <div className={dark ? "tone-fixed bg-ink-900 text-ink-50" : ""}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-site pb-24 pt-8 md:pb-16">
        <Breadcrumb dark={dark} items={[{ href: "/", label: "Home" }, dark ? { href: "/mens-vitality", label: "Men's Vitality" } : { href: `/shop/${p.category}`, label: cat?.name ?? "Shop" }, { label: p.name }]} />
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
            <p>This is a traditional herbal preparation and is not a substitute for medical advice. If you have a medical condition, are pregnant, or take regular medicines, please consult a doctor or our hakeem before use.</p>
          </div>
        </section>

        {fbt.length > 1 ? (
          <section className="mt-16">
            <SectionHeader dark={dark} title="Frequently bought together" />
            <BoughtTogether items={fbt.map((x) => ({ slug: x.slug, name: x.name, price: x.price, size: x.size, images: x.images }))} dark={dark} />
          </section>
        ) : null}

        <section id="reviews" className="mt-16 scroll-mt-32">
          <SectionHeader dark={dark} overline="Reviews" title="What customers say" />
          <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
            <div className={`rounded-2xl border p-6 ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
              <p className="font-display text-5xl font-bold">{p.rating.toFixed(1)}</p>
              <Stars rating={p.rating} size={18} className="mt-2" />
              <p className={`mt-1 text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>Based on {p.reviews} reviews</p>
              <div className="mt-5 space-y-2">
                {dist.map((d) => (
                  <div key={d.s} className="flex items-center gap-2 text-sm">
                    <span className="w-3">{d.s}</span>
                    <Icon name="star" size={12} className="text-gold-500" fill="currentColor" />
                    <div className={`h-2 flex-1 overflow-hidden rounded-full ${dark ? "bg-ink-700" : "bg-ink-100"}`}>
                      <div className="h-full rounded-full bg-gold-500" style={{ width: `${d.pct}%` }} />
                    </div>
                    <span className={`w-9 text-right ${dark ? "text-ink-300" : "text-ink-500"}`}>{d.pct}%</span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <WhatsAppButton href={waMsg("review", { product: p.name })} size="sm">
                  Write a review
                </WhatsAppButton>
              </div>
            </div>
            <Stagger className="grid gap-4">
              {TESTIMONIALS.slice(0, 3).map((t) => (
                <StaggerItem key={t.name} className={`rounded-2xl border p-5 ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">{t.name}</span>
                    <Stars rating={t.rating} />
                  </div>
                  <p className={`mt-2 ${dark ? "text-ink-200" : "text-ink-600"}`}>{t.text}</p>
                  <p className={`mt-2 text-xs ${dark ? "text-ink-400" : "text-ink-400"}`}>{t.city} • Verified buyer</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {related.length ? (
          <section className="mt-16">
            <SectionHeader dark={dark} title="You may also like" />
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
