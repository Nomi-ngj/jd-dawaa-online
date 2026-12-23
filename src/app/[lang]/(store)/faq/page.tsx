import { scriptJson } from "@/lib/safe";
import { getSettings } from "@/lib/settings";
import { FaqList } from "@/components/FaqList";
import { WhatsAppButton } from "@/components/ui";
import { waLink } from "@/lib/catalog";
import { getT } from "@/lib/i18n/server";
import { localFaqs } from "@/lib/i18n/localize";
import { getFaqs } from "@/lib/content";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "faq", "/faq");
}

export default async function FaqPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const faqs = localFaqs(await getFaqs(), t);
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.flatMap((g) => g.items.map((it) => ({ "@type": "Question", name: it.q, acceptedAnswer: { "@type": "Answer", text: it.a } }))) };
  return (
    <div className="container-site section max-w-4xl pt-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: scriptJson(jsonLd) }} />
      <h1 className="text-h1">{t("frequently_asked_questions_title")}</h1>
      <div className="mt-10 space-y-10">
        {faqs.map((g) => (
          <section key={g.group}>
            <h2 className="mb-4 font-display text-2xl font-semibold">{g.group}</h2>
            <FaqList items={g.items} />
          </section>
        ))}
      </div>
      <div className="mt-12 flex flex-col items-center gap-3 rounded-2xl bg-herb-50 p-8 text-center">
        <p className="font-display text-xl font-semibold">{t("still_have_a_question")}</p>
        <WhatsAppButton href={waLink(t("whatsapp_general"))}>{t("ask_us_on_whatsapp")}</WhatsAppButton>
      </div>
    </div>
  );
}
