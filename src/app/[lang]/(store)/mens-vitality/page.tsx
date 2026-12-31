import { MensThemePicker } from "@/components/MensThemePicker";
import { DEFAULT_SETTINGS, MENS_THEMES_ON } from "@/lib/site-settings";
import { ShrinkHero } from "@/components/ShrinkHero";
import { ComingSoonFeature } from "@/components/ComingSoonFeature";
import { getSettings } from "@/lib/settings";
import { concernChoices } from "@/lib/content";
import { getProducts, getProduct } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { ConsultForm, FormNote } from "@/components/forms";
import { Icon } from "@/components/Icon";
import { Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ButtonLink, SectionHeader, WhatsAppButton } from "@/components/ui";
import { S, formatPrice, pageImage, waLink, comingSoon } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { FaqList } from "@/components/FaqList";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "mens_vitality", "/mens-vitality");
}

/** The King Power Syrup photo has a version for each colour theme (.mens-shot in themeCss); other pictures stay as they are. */
const shot = (src: string) => `h-full w-full bg-cover bg-center ${src === DEFAULT_SETTINGS.pages.images.mensHero ? "mens-shot" : ""}`;

export default async function MensPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const products = (await getProducts({ category: "mens-vitality" })).concat((await getProduct("vitality-kit")) ?? []).map((p) => localProduct(p, t));
  const spotlight = products.find((p) => p.slug === S().pages.mensSpotlight) ?? products[0];
  const kit = products.find((p) => p.slug === "vitality-kit" && !comingSoon(p));
  const soon = products.find(comingSoon);
  return (
    <div className="tone-fixed mens-theme bg-ink-900 text-ink-50">
      {/* Hero */}
      <ShrinkHero className="relative isolate overflow-hidden">
        <span className="mens-glow absolute inset-0 -z-10" aria-hidden />
        <div className="container-site grid items-center shrink-pad gap-10 [--pb:3rem] [--pt:3rem] md:[--pb:5rem] md:[--pt:5rem] lg:grid-cols-2">
          <div>
            <Reveal>
              <p className="text-overline mb-3 text-gold-500">{t("mens_private_and_discreet")}</p>
              <div className="shrink-title"><h1 className="text-display text-gold-300">{t("mens_hero_title")}</h1></div>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-200">{t("mens_hero_text")}</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#products" size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">{t("shop_the_range")}</ButtonLink>
              <ButtonLink href="#private-consult" variant="gold" size="lg">{t("private_consultation")}</ButtonLink>
            </Reveal>
            {MENS_THEMES_ON ? <Reveal delay={0.15} className="mt-7"><MensThemePicker initial={S().theme.mens} /></Reveal> : null}
          </div>
          <Reveal delay={0.1} className="shrink-media relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)] border border-gold-700/30">
            <Parallax className="absolute -inset-y-8 inset-x-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className={shot(pageImage("mensHero"))}><img src={pageImage("mensHero")} alt={t("mens_hero_image_alt")} className="h-full w-full object-cover" /></div>
            </Parallax>
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 to-transparent" />
          </Reveal>
        </div>
      </ShrinkHero>

      {/* Privacy strip */}
      <section className="border-y border-gold-700/20 bg-ink-800">
        <Stagger className="container-site grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {[
            { i: "box", t: t("discreet_plain_packaging") },
            { i: "lock", t: t("private_billing_name") },
            { i: "chat", t: t("confidential_consultation") },
            { i: "cash", t: t("cash_on_delivery") },
          ].map((x) => (
            <StaggerItem key={x.i} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-gold-700/40 text-gold-500">
                <Icon name={x.i} size={20} />
              </span>
              <span className="text-sm font-medium text-ink-100">{x.t}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Shop by need */}
      <section className="section">
        <div className="container-site">
          <SectionHeader dark overline={t("shop_by_need")} title={t("find_what_suits_you")} />
          <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { i: "bolt", t: t("need_stamina"), d: t("need_stamina_text") },
              { i: "shield", t: t("need_strength"), d: t("need_strength_text") },
              { i: "sparkle", t: t("need_vitality"), d: t("need_vitality_text") },
              { i: "leaf", t: t("need_wellness"), d: t("need_wellness_text") },
            ].map((x) => (
              <StaggerItem key={x.t}>
                <a href="#products" className="group flex h-full flex-col gap-3 rounded-2xl border border-gold-700/30 bg-ink-800 p-5 transition-colors hover:border-gold-500/60">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-gold-500/10 text-gold-500 transition-colors group-hover:bg-gold-500 group-hover:text-on-accent">
                    <Icon name={x.i} size={22} />
                  </span>
                  <span className="font-display text-lg font-semibold text-ink-50">{x.t}</span>
                  <span className="text-sm text-ink-300">{x.d}</span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="section scroll-mt-28 pt-0">
        <div className="container-site">
          <SectionHeader dark overline={t("nav_products")} title={t("mens_range_title")} />
          <ShopView products={products.map(toShop)} showCategoryFilter={false} dark />
        </div>
      </section>

      {soon ? <ComingSoonFeature p={soon} t={t} dark /> : null}

      {/* Spotlight */}
      {spotlight ? (
        <section className="section bg-ink-800">
          <div className="container-site grid items-center gap-10 lg:grid-cols-2">
            <Reveal className="overflow-hidden rounded-[var(--radius-banner)] border border-gold-700/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className={`aspect-[4/3] overflow-hidden ${shot(spotlight.images[0])}`}><img src={spotlight.images[0]} alt={spotlight.name} className="h-full w-full object-cover" /></div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-overline text-gold-500">{t("featured")}</p>
              <h2 className="text-h2 mt-2 text-gold-300">{spotlight.name}</h2>
              <p className="mt-3 text-ink-200">{spotlight.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {t("mens_spotlight_ingredients").split("\n").filter(Boolean).map((x) => (
                  <span key={x} className="rounded-full border border-gold-700/40 px-3 py-1.5 text-sm text-ink-100">{x}</span>
                ))}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-ink-900 p-4">
                  <p className="font-semibold text-ink-50">{t("tab_how_to_use")}</p>
                  <p className="mt-1 text-sm text-ink-300">{spotlight.howToUse}</p>
                </div>
                <div className="rounded-2xl bg-ink-900 p-4">
                  <p className="font-semibold text-ink-50">{t("who_its_for")}</p>
                  <p className="mt-1 text-sm text-ink-300">{t("mens_who_its_for_text")}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <span className="font-display text-3xl font-bold text-gold-300">{comingSoon(spotlight) ? t("coming_soon") : formatPrice(spotlight.price)}</span>
                <ButtonLink href={`/product/${spotlight.slug}`} size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">{t("view_product")}</ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {kit ? (
        <section className="section">
          <div className="container-site">
            <Reveal className="flex flex-col items-start justify-between gap-6 rounded-[var(--radius-banner)] border border-gold-700/40 bg-gradient-to-br from-ink-800 to-ink-900 p-8 md:flex-row md:items-center md:p-12">
              <div>
                <p className="text-overline text-gold-500">{kit.badge}</p>
                <h2 className="text-h2 mt-2 text-gold-300">{kit.name}</h2>
                <p className="mt-2 max-w-lg text-ink-200">{kit.short}</p>
              </div>
              <div className="flex items-center gap-5">
                <div>
                  <p className="font-display text-3xl font-bold text-gold-300">{formatPrice(kit.price)}</p>
                  {kit.oldPrice ? <p className="text-ink-400 line-through">{formatPrice(kit.oldPrice)}</p> : null}
                </div>
                <ButtonLink href={`/product/${kit.slug}`} size="lg" className="!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none">{t("get_the_kit")}</ButtonLink>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Private consult */}
      <section id="private-consult" className="section scroll-mt-28 bg-ink-800">
        <div className="container-site grid gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-overline text-gold-500">{t("talk_to_hakeem_privately")}</p>
            <h2 className="text-h2 mt-2 text-gold-300">{t("mens_consult_title")}</h2>
            <p className="mt-3 text-ink-200">{t("mens_consult_text")}</p>
            {S().whatsapp.showMens ? (
              <div className="mt-6">
                <WhatsAppButton href={waLink(t("whatsapp_mens"))} size="lg">{t("chat_privately_on_whatsapp")}</WhatsAppButton>
              </div>
            ) : null}
            <p className="mt-6 flex items-center gap-2 text-sm text-ink-300"><Icon name="lock" size={16} className="text-gold-500" /> {t("details_never_shared")}</p>
          </Reveal>
          <Reveal delay={0.1} className="rounded-2xl bg-ink-50 p-6 text-ink-800">
            <FormNote />
            <ConsultForm compact defaultConcern="Men's Vitality" concerns={await concernChoices(t)} />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site max-w-3xl">
          <SectionHeader dark title={t("frequently_asked_questions")} />
          <FaqList
            dark
            items={[
              { q: t("mens_faq_1_q"), a: t("mens_faq_1_a") },
              { q: t("mens_faq_2_q"), a: t("mens_faq_2_a") },
              { q: t("mens_faq_3_q"), a: t("mens_faq_3_a") },
              { q: t("mens_faq_4_q"), a: t("mens_faq_4_a") },
            ]}
          />
          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-gold-700/40 bg-ink-800 p-5 text-sm text-ink-200">
            <Icon name="shield" size={20} className="shrink-0 text-gold-500" />
            <p><strong className="text-gold-300">{t("adults_18_only")}</strong> {t("mens_safety_note")}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
