import { scriptJson } from "@/lib/safe";
import Link from "@/components/Link";
import { concernTags, formatPrice, pageImage, comingSoon } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { getProducts } from "@/lib/queries";
import { bannerProduct } from "@/lib/banner";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { ArrowLink, SectionHeader } from "@/components/ui";
import { toCard } from "@/lib/shop";
import { Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { PackageBanner } from "@/components/PackageBanner";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "home", "/", { absolute: true });
}

export default async function HomePage({ params }: P) {
  const { lang } = await params;
  const settings = await getSettings();
  const t = await getT(lang);
  const site = siteUrl(settings);
  const c = settings.contact;
  // who we are, for Google: name, logo, phone and social pages
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site}/#org`,
        name: t("brand_name"),
        url: site,
        logo: `${site}/icon.svg`,
        email: c.email || undefined,
        telephone: c.phoneDisplay || undefined,
        address: c.address ? { "@type": "PostalAddress", streetAddress: c.address, addressCountry: "PK" } : undefined,
        sameAs: [c.facebook, c.instagram, c.youtube, c.tiktok].filter(Boolean),
      },
      { "@type": "WebSite", "@id": `${site}/#site`, url: `${site}/${lang}`, name: t("brand_name"), inLanguage: lang, publisher: { "@id": `${site}/#org` }, potentialAction: { "@type": "SearchAction", target: `${site}/${lang}/search?q={q}`, "query-input": "required name=q" } },
    ],
  };
  const raw = await bannerProduct();
  const pkg = raw ? localProduct(raw, t) : null;
  const mens = ((await getProducts({ category: "mens-vitality", limit: 3 })) ?? []).map((p) => localProduct(p, t));
  const shop = (await getProducts()).filter((p) => p.category !== "mens-vitality" && !p.concerns.includes("energy"));
  const featured = shop.filter((p) => p.featured && p.slug !== pkg?.slug);
  const inStock = featured.filter((p) => p.stock > 0);
  const top = inStock.length ? inStock : featured; // everything sold out: still show what the shop sells
  // full rows only: 4 or 8, or whatever there is when fewer than 4
  const best = top.slice(0, top.length >= 8 ? 8 : 4).map((p) => localProduct(p, t));
  const concerns = concernTags().filter((c) => shop.some((p) => p.concerns.includes(c.tag)));
  const promises = t("promises").split("\n").map((x) => x.trim()).filter(Boolean);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(jsonLd) }} />
      {pkg ? <PackageBanner product={pkg} label={t("package_banner_label")} t={t} /> : null}

      {/* Promises, one quiet line under the banner */}
      {promises.length ? (
        <div className="border-b border-ink-200">
          <ul className="container-site flex flex-wrap items-center justify-center gap-x-12 gap-y-3 py-6 text-[14px] tracking-[0.03em] text-ink-600">
            {promises.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* BEST SELLERS: the products marked "Best seller" in admin */}
      {best.length ? (
        <section className="section">
          <div className="container-site">
            <SectionHeader title={t("home_best_title")} action={<ArrowLink href="/shop">{t("all_products")}</ArrowLink>} />
            <Stagger className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4 md:gap-y-12">
              {best.map((p) => (
                <StaggerItem key={p.slug} className="h-full">
                  <ProductCard p={toCard(p)} />
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink-200 pt-6">
              <p className="text-[15px] text-ink-600">{t("home_shop_by_concern")}</p>
              <ul className="flex flex-wrap gap-2">
                {concerns.map((c) => (
                  <li key={c.tag}>
                    <Link href={`/shop?concern=${c.tag}`} className="inline-flex h-10 items-center rounded-[var(--radius-btn)] border border-ink-300 px-4 text-sm text-ink-800 transition-colors hover:border-ink-800">
                      {t(`tag_${c.tag}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* MEN'S VITALITY */}
      <section className={best.length ? "section pt-0" : "section"}>
        <div className="container-site">
          <div className="tone-fixed mens-theme relative isolate grid overflow-hidden rounded-[var(--radius-banner)] bg-[color-mix(in_oklab,var(--t-ink)_92%,var(--t-action))] text-ink-0 lg:grid-cols-2">
            <span className="mens-glow absolute inset-0 -z-10" aria-hidden />
            <Link href="/mens-vitality" className="group relative block min-h-[280px] overflow-hidden sm:min-h-[380px] lg:min-h-[640px]" aria-label={t("explore_mens_vitality")}>
              <Parallax className="absolute -inset-y-12 inset-x-0" distance={44}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pageImage("homeMens")} alt={t("mens_image_alt")} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-enter)] group-hover:scale-[1.05]" />
              </Parallax>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/25" />
            </Link>
            <div className="flex flex-col justify-center px-7 py-14 sm:px-12 lg:px-16 lg:py-20">
              <Reveal>
                <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300">
                  <span className="h-px w-10 bg-gold-500" />
                  {t("nav_mens_vitality")}
                </p>
                <h2 className="mt-6 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.75rem)] leading-[1.03] tracking-[-0.015em] text-ink-0">{t("home_mens_title")}</h2>
                <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-0/70">{t("home_mens_text")}</p>
              </Reveal>
              {mens.length ? (
                <Reveal delay={0.1}>
                  <ul className="mt-10 border-t border-ink-0/12">
                    {mens.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/product/${p.slug}`} className="group flex items-center justify-between gap-6 border-b border-ink-0/12 py-4">
                          <span className="text-[16px] text-ink-0/90 transition-transform duration-500 ease-[var(--ease-enter)] group-hover:translate-x-1.5">{p.name}</span>
                          <span className="shrink-0 font-display text-[18px] text-gold-300">{comingSoon(p) ? t("coming_soon") : formatPrice(p.price)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ) : null}
              <Reveal delay={0.18} className="mt-10 flex flex-wrap items-center gap-6">
                <Link href="/mens-vitality" className="group/btn inline-flex h-14 items-center gap-3 rounded-[var(--radius-btn)] border border-gold-500/70 px-8 text-[15px] tracking-[0.03em] text-ink-0 transition-colors duration-300 hover:bg-gold-500 hover:text-on-accent">
                  {t("explore_mens_vitality")}
                  <Icon name="arrowRight" size={17} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                </Link>
                <span className="flex items-center gap-2 text-[14px] text-ink-0/55"><Icon name="lock" size={15} /> {t("plain_unmarked_packaging")}</span>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* MOTHERHOOD */}
      <section className="section pt-0">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-24">
          <div className="order-2 lg:order-1">
            <Reveal>
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-brand-500">
                <span className="h-px w-10 bg-gold-500" />
                {t("motherhood_care")}
              </p>
              <h2 className="mt-6 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.75rem)] leading-[1.03] tracking-[-0.015em]">{t("home_motherhood_title")}</h2>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-600">{t("home_motherhood_text")}</p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-ink-200 bg-ink-200 sm:grid-cols-2">
                {[
                  { stage: t("concern_trying_to_conceive"), text: t("stage_trying_text"), href: "/motherhood#journey" },
                  { stage: t("tag_pregnancy"), text: t("stage_pregnancy_text"), href: "/motherhood#journey" },
                ].map((s) => (
                  <Link key={s.stage} href={s.href} className="group block bg-ink-0 p-7 transition-colors duration-300 hover:bg-ink-25">
                    <p className="flex items-center justify-between font-display text-[22px] text-ink-800">
                      {s.stage}
                      <Icon name="arrowRight" size={17} className="text-gold-700 transition-transform duration-300 group-hover:translate-x-1" />
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{s.text}</p>
                  </Link>
                ))}
              </div>
            </Reveal>
            <Reveal delay={0.18} className="mt-10">
              <Link href="/motherhood" className="group/btn inline-flex h-14 items-center gap-3 rounded-[var(--radius-btn)] bg-brand-500 px-8 text-[15px] tracking-[0.03em] text-ink-0 transition-colors duration-300 hover:bg-brand-600">
                {t("explore_motherhood_care")}
                <Icon name="arrowRight" size={17} className="transition-transform duration-300 group-hover/btn:translate-x-1" />
              </Link>
            </Reveal>
          </div>
          <Reveal className="order-1 lg:order-2">
            <Link href="/motherhood" className="group relative block" aria-label={t("explore_motherhood_care")}>
              <div className="absolute -inset-3 border border-gold-500/40 sm:-inset-4" aria-hidden />
              <div className="relative aspect-[4/5] overflow-hidden">
                <Parallax className="absolute -inset-y-12 inset-x-0" distance={44}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pageImage("homeMotherhood")} alt={t("motherhood_image_alt")} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-enter)] group-hover:scale-[1.05]" />
                </Parallax>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
