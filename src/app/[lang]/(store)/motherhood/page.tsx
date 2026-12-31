import { ShrinkHero } from "@/components/ShrinkHero";
import { ComingSoonFeature } from "@/components/ComingSoonFeature";
import { getSettings } from "@/lib/settings";
import { concernChoices } from "@/lib/content";
import { getProduct, getProducts } from "@/lib/queries";
import { S, pageImage, waLink, comingSoon } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { toCard } from "@/lib/shop";
import { ConsultForm, FormNote } from "@/components/forms";
import { FaqList } from "@/components/FaqList";
import { Icon } from "@/components/Icon";
import { MotherhoodJourney } from "@/components/MotherhoodJourney";
import { PackageStrip } from "@/components/PackageBanner";
import { Parallax, Reveal } from "@/components/motion";
import { WhatsAppButton } from "@/components/ui";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "motherhood", "/motherhood");
}

export default async function MotherhoodPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const all = (await getProducts({ category: "motherhood" })).map((p) => localProduct(p, t));
  const rawPkg = (await getProduct("motherhood-complete-package")) ?? null;
  const pkg = rawPkg ? localProduct(rawPkg, t) : null;
  const showPkg = [pkg, ...all.filter((p) => /package|kit|course/i.test(p.slug))].find((p) => p && p.active && !comingSoon(p)) ?? null;
  const by = (tag: string) => all.filter((p) => p.concerns.includes(tag) && p.slug !== showPkg?.slug).map(toCard);

  const soon = all.find(comingSoon);
  return (
    <>
      {/* Hero */}
      <ShrinkHero className="tone-fixed velvet relative isolate overflow-hidden text-ink-0">
        <span className="velvet-glow" aria-hidden />
        <div className="container-site grid items-center shrink-pad gap-14 [--pb:3.5rem] [--pt:3.5rem] lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:[--pb:6rem] lg:[--pt:6rem]">
          <div>
            <Reveal>
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300">
                <span className="h-px w-10 bg-gold-500" />
                {t("motherhood_care")}
              </p>
              <div className="shrink-title"><h1 className="mt-6 font-display text-[clamp(2.75rem,1.6rem+4.2vw,5.5rem)] leading-[0.98] tracking-[-0.02em] text-ink-0">{t("motherhood_hero_title")}</h1></div>
              <p className="mt-8 max-w-xl text-[18px] leading-relaxed text-ink-0/75">{t("motherhood_hero_text")}</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-3">
              <a href="#journey" className="inline-flex h-14 items-center gap-3 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] font-medium tracking-[0.03em] text-on-accent transition-colors hover:bg-gold-300">
                {t("find_your_stage")} <Icon name="arrowRight" size={17} />
              </a>
            </Reveal>
            <Reveal delay={0.18}>
              <ul className="mt-12 grid max-w-xl grid-cols-1 border-t border-ink-0/15 sm:grid-cols-3">
                {[
                  { i: "lock" as const, t: t("private_consultation_short") },
                  { i: "box" as const, t: t("discreet_packaging") },
                  { i: "cash" as const, t: t("cash_on_delivery") },
                ].map((x) => (
                  <li key={x.t} className="flex items-center gap-2.5 border-b border-ink-0/15 py-4 text-[14.5px] text-ink-0/85 sm:border-b-0">
                    <Icon name={x.i} size={17} className="text-gold-300" /> {x.t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.12} className="relative mx-auto w-full max-w-[500px] px-4 sm:px-0"><div className="shrink-media relative">
            <div className="absolute -inset-3 border border-gold-500/45 sm:-inset-4" aria-hidden />
            <div className="relative aspect-[4/5] overflow-hidden shadow-[0_50px_120px_-40px_rgba(0,0,0,0.75)]">
              <Parallax className="absolute -inset-y-10 inset-x-0" distance={40}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pageImage("motherhoodHero")} alt={t("motherhood_image_alt")} className="h-full w-full object-cover" />
              </Parallax>
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>
          </div></Reveal>
        </div>
      </ShrinkHero>

      {/* Journey */}
      <section id="journey" className="section scroll-mt-28 bg-[color-mix(in_oklab,var(--t-action)_7%,var(--t-bg))]">
        <div className="container-site">
          <Reveal className="max-w-2xl">
            <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-brand-500">
              <span className="h-px w-10 bg-gold-500" />
              {t("your_journey")}
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.75rem)] leading-[1.03] tracking-[-0.015em]">{t("where_are_you_in_journey")}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-600">{t("choose_stage_text")}</p>
          </Reveal>
          <MotherhoodJourney
            stages={[
              {
                id: "fertility",
                label: t("concern_trying_to_conceive"),
                title: t("stage1_title"),
                intro: t("stage1_intro"),
                care: t("stage1_care"),
                steps: [
                  { t: t("stage1_step1_title"), d: t("stage1_step1_text") },
                  { t: t("stage1_step2_title"), d: t("stage1_step2_text") },
                  { t: t("stage1_step3_title"), d: t("stage1_step3_text") },
                ],
                products: by("fertility"),
              },
              {
                id: "pregnancy",
                label: t("tag_pregnancy"),
                title: t("stage2_title"),
                intro: t("stage2_intro"),
                care: t("stage2_care"),
                steps: [
                  { t: t("stage2_step1_title"), d: t("stage2_step1_text") },
                  { t: t("stage2_step2_title"), d: t("stage2_step2_text") },
                  { t: t("stage2_step3_title"), d: t("stage2_step3_text") },
                ],
                products: by("pregnancy"),
              },
            ]}
          />
        </div>
      </section>

      {/* Package */}
      {showPkg ? (
        <div className="pt-16 md:pt-20">
          <PackageStrip product={showPkg} label={t("complete_motherhood_package")} t={t} />
        </div>
      ) : (
        <section className="container-site pt-16 md:pt-20">
          <Reveal className="tone-fixed velvet relative isolate flex flex-col items-start gap-8 overflow-hidden rounded-[var(--radius-banner)] p-8 text-ink-0 md:flex-row md:items-center md:justify-between md:p-14">
            <span className="velvet-glow" aria-hidden />
            <div>
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300"><span className="h-px w-10 bg-gold-500" />{t("complete_package")}</p>
              <h2 className="mt-4 font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.05] text-ink-0">{t("complete_motherhood_package")}</h2>
              <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-ink-0/75">{t("motherhood_package_text")}</p>
            </div>
            <a href="#private-consult" className="inline-flex h-14 shrink-0 items-center gap-2.5 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] font-medium text-on-accent transition-colors hover:bg-gold-300">{t("ask_hakeem_about_it")}</a>
          </Reveal>
        </section>
      )}

      {soon ? <ComingSoonFeature p={soon} t={t} /> : null}

      {/* Private consultation */}
      <section id="private-consult" className="scroll-mt-28 py-16 md:py-20">
        <div className="container-site">
          <div className="tone-fixed velvet-deep grid gap-12 overflow-hidden rounded-[var(--radius-banner)] p-7 text-ink-0 sm:p-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16 lg:p-16">
            <Reveal className="lg:pt-4">
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300"><span className="h-px w-10 bg-gold-500" />{t("private_guidance")}</p>
              <h2 className="mt-6 font-display text-[clamp(2.25rem,1.5rem+2.4vw,3.5rem)] leading-[1.03] tracking-[-0.015em] text-ink-0">{t("motherhood_consult_title")}</h2>
              <p className="mt-6 text-[17px] leading-relaxed text-ink-0/72">{t("motherhood_consult_text")}</p>
              {S().whatsapp.showMotherhood ? (
                <div className="mt-9">
                  <WhatsAppButton href={waLink(t("whatsapp_motherhood"))} size="lg">{t("chat_privately_on_whatsapp")}</WhatsAppButton>
                </div>
              ) : null}
              <p className="mt-8 flex items-center gap-2 text-sm text-ink-0/60"><Icon name="lock" size={16} className="text-gold-300" /> {t("details_never_shared")}</p>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[var(--radius-card)] bg-ink-50 p-6 text-ink-800 md:p-9">
              <FormNote />
              <ConsultForm defaultConcern="Trying to conceive" concerns={await concernChoices(t)} />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-[color-mix(in_oklab,var(--t-accent)_10%,var(--t-bg))]">
        <div className="container-narrow">
          <Reveal className="mb-10">
            <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-brand-500"><span className="h-px w-10 bg-gold-500" />{t("questions")}</p>
            <h2 className="mt-5 font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-[1.05] tracking-[-0.015em]">{t("questions_mothers_ask")}</h2>
          </Reveal>
          <FaqList
            items={[
              { q: t("mother_faq_1_q"), a: t("mother_faq_1_a") },
              { q: t("mother_faq_2_q"), a: t("mother_faq_2_a") },
              { q: t("mother_faq_3_q"), a: t("mother_faq_3_a") },
              { q: t("mother_faq_4_q"), a: t("mother_faq_4_a") },
            ]}
          />
          <p className="mt-10 flex gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-brand-500/25 bg-ink-25 p-5 text-sm leading-relaxed text-ink-600">
            <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-brand-500" />
            {t("motherhood_disclaimer")}
          </p>
        </div>
      </section>
    </>
  );
}
