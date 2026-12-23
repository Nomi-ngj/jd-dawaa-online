import { S, pageImage } from "@/lib/catalog";
import { Icon } from "@/components/Icon";
import { getLatestReviews } from "@/lib/reviews";
import { CountUp, Parallax, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ConsultBand, Reviews } from "@/components/sections";
import { SectionHeader } from "@/components/ui";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "about", "/about");
}

export default async function AboutPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  return (
    <>
      <section className="relative overflow-hidden bg-ink-25">
        <div className="container-site relative py-12 text-center md:py-20">
          <Reveal>
            <p className="text-overline mb-3 text-herb-500">{t("our_story")}</p>
            <h1 className="text-display mx-auto max-w-3xl">{t("about_title")}</h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-ink-500">{t("about_intro")}</p>
          </Reveal>
        </div>
      </section>
      <section className="section">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-banner)]">
            <Parallax className="absolute -inset-y-6 inset-x-0" distance={30}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pageImage("about")} alt={t("about_image_alt")} className="h-full w-full object-cover" />
            </Parallax>
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 text-[17px] leading-relaxed text-ink-600">
            <h2 className="text-h2 text-ink-800">{t("about_story_title")}</h2>
            <p>{t("about_story_1")}</p>
            <p>{t("about_story_2")}</p>
            <p>{t("about_story_3")}</p>
          </Reveal>
        </div>
      </section>
      <section className="section bg-ink-25">
        <div className="container-site">
          <SectionHeader center overline={t("our_values")} title={t("what_we_stand_for")} />
          <Stagger className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-5">
            {[
              { i: "leaf", t: t("value_purity"), d: t("value_purity_text") },
              { i: "sparkle", t: t("value_tradition"), d: t("value_tradition_text") },
              { i: "shield", t: t("value_hygiene"), d: t("value_hygiene_text") },
              { i: "chat", t: t("value_honesty"), d: t("value_honesty_text") },
            ].map((v) => (
              <StaggerItem key={v.t} className="rounded-2xl border border-ink-200 bg-ink-25 p-6">
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-gold-700"><Icon name={v.i} size={24} /></span>
                <p className="font-display text-xl font-semibold">{v.t}</p>
                <p className="mt-1 text-sm text-ink-500">{v.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="section">
        <div className="container-site">
          <SectionHeader center overline={t("our_process")} title={t("how_our_oils_are_made")} />
          <Stagger className="grid gap-5 md:grid-cols-4">
            {[
              { t: t("process_sourcing"), d: t("process_sourcing_text") },
              { t: t("process_pressing"), d: t("process_pressing_text") },
              { t: t("process_filtering"), d: t("process_filtering_text") },
              { t: t("process_bottling"), d: t("process_bottling_text") },
            ].map((s, i) => (
              <StaggerItem key={s.t} className="relative rounded-2xl border border-ink-200 bg-white p-6">
                <span className="font-display text-5xl font-bold text-herb-100" dir="ltr">0{i + 1}</span>
                <p className="mt-2 font-display text-xl font-semibold">{s.t}</p>
                <p className="mt-1 text-sm text-ink-500">{s.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <section className="bg-ink-800 text-white">
        <div className="container-site grid grid-cols-1 gap-8 py-14 text-center sm:grid-cols-3">
          {[{ n: S().pages.stats.customers, s: "+", l: t("customers_served") }, { n: S().pages.stats.products, s: "+", l: t("pure_products") }, { n: S().pages.stats.cities, s: "+", l: t("cities_delivered") }].map((x) => (
            <div key={x.l}>
              <CountUp to={x.n} suffix={x.s} className="font-display text-5xl font-bold text-gold-300" />
              <p className="mt-1 text-ink-200">{x.l}</p>
            </div>
          ))}
        </div>
      </section>
      <Reviews t={t} reviews={await getLatestReviews(3)} />
      <div className="section"><ConsultBand t={t} /></div>
    </>
  );
}
