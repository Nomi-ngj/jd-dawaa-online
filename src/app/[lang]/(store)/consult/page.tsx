import { getSettings } from "@/lib/settings";
import { concernChoices } from "@/lib/content";
import { ConsultForm } from "@/components/forms";
import { FaqList } from "@/components/FaqList";
import { Icon } from "@/components/Icon";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { ButtonLink, SectionHeader, WhatsAppButton } from "@/components/ui";
import { S, pageImage, waLink } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "consult", "/consult");
}

export default async function ConsultPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  return (
    <>
      <section className="relative overflow-hidden bg-ink-25">
        <div className="container-site relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-2">
          <div>
            <Reveal>
              <p className="text-overline mb-3 text-herb-500">{t("consult_overline")}</p>
              <h1 className="text-display">{t("consult_title")}</h1>
              <p className="mt-5 max-w-lg text-lg text-ink-500">{t("consult_intro")}</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8 flex flex-wrap gap-3">
              <WhatsAppButton href={waLink(t("whatsapp_hakeem"))} size="lg">{t("chat_on_whatsapp")}</WhatsAppButton>
              <ButtonLink href="#request" variant="secondary" size="lg">{t("request_a_call")}</ButtonLink>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="overflow-hidden rounded-[var(--radius-banner)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pageImage("consult")} alt={t("consult_image_alt")} className="aspect-[4/3] w-full object-cover" />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site">
          <SectionHeader center overline={t("how_it_works")} title={t("three_simple_steps")} />
          <Stagger className="relative grid gap-6 md:grid-cols-3">
            {[
              { i: "chat", t: t("consult_step1"), d: t("consult_step1_text") },
              { i: "phone", t: t("consult_step2"), d: t("consult_step2_text") },
              { i: "leaf", t: t("consult_step3"), d: t("consult_step3_text") },
            ].map((s, i) => (
              <StaggerItem key={s.t} className="relative flex flex-col items-center gap-3 rounded-2xl border border-ink-200 bg-white p-6 text-center">
                <span className="absolute -top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-ink-800 px-2.5 py-0.5 text-xs font-bold text-white">{t("step_n", { n: i + 1 })}</span>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-herb-50 text-herb-500"><Icon name={s.i} size={26} /></span>
                <p className="font-display text-xl font-semibold">{s.t}</p>
                <p className="text-sm text-ink-500">{s.d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="request" className="section scroll-mt-28 bg-ink-25">
        <div className="container-site grid gap-10 lg:grid-cols-[360px_1fr]">
          <div className="space-y-6">
            <Reveal className="rounded-2xl border border-ink-200 bg-ink-25 p-6">
              <div className="flex items-center gap-4">
                {S().pages.hakeemPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={S().pages.hakeemPhoto} alt={t("our_hakeem")} className="h-16 w-16 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="grid h-16 w-16 place-items-center rounded-full bg-gold-100 font-display text-2xl font-bold text-gold-700">{t("our_hakeem").trim().charAt(0)}</span>
                )}
                <div>
                  <p className="font-display text-xl font-semibold">{t("our_hakeem")}</p>
                  <p className="text-sm text-ink-500">{t("unani_practitioner")}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-2 text-sm text-ink-600">
                <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> {t("years_of_experience")}</li>
                <li className="flex items-center gap-2"><Icon name="check" size={16} className="text-herb-500" /> {t("languages_spoken")}</li>
                <li className="flex items-center gap-2"><Icon name="clock" size={16} className="text-herb-500" /> {t("opening_hours")}</li>
              </ul>
            </Reveal>
            <Reveal delay={0.05} className="flex items-start gap-3 rounded-2xl bg-herb-50 p-5 text-sm text-herb-700">
              <Icon name="lock" size={20} className="shrink-0" />
              <p>{t("info_stays_private")}</p>
            </Reveal>
            <p className="text-sm text-ink-500">{t("emergency_note")}</p>
          </div>
          <Reveal delay={0.1} className="rounded-2xl border border-ink-200 bg-white p-6 md:p-8">
            <h2 className="mb-6 font-display text-2xl font-semibold">{t("request_a_consultation")}</h2>
            <ConsultForm concerns={await concernChoices(t)} />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container-site max-w-3xl">
          <SectionHeader title={t("questions_about_consultations")} />
          <FaqList items={[
            { q: t("consult_faq_1_q"), a: t("consult_faq_1_a") },
            { q: t("consult_faq_2_q"), a: t("consult_faq_2_a", { hours: t("opening_hours") }) },
            { q: t("consult_faq_3_q"), a: t("consult_faq_3_a") },
            { q: t("consult_faq_4_q"), a: t("consult_faq_4_a") },
          ]} />
        </div>
      </section>
    </>
  );
}
