import Link from "@/components/Link";
import { S } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "privacy", "/privacy");
}

export default async function PrivacyPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const v = { phone: S().contact.phoneDisplay, email: S().contact.email || S().contact.phoneDisplay };
  const sections = [
    { id: "orders", t: t("privacy_orders"), body: [t("privacy_orders_1"), t("privacy_orders_2")] },
    { id: "visits", t: t("privacy_visits"), body: [t("privacy_visits_1"), t("privacy_visits_2")] },
    { id: "cookies", t: t("privacy_cookies"), body: [t("privacy_cookies_1")] },
    { id: "offers", t: t("privacy_offers"), body: [t("privacy_offers_1")] },
    { id: "sharing", t: t("privacy_sharing"), body: [t("privacy_sharing_1")] },
    { id: "keeping", t: t("privacy_keeping"), body: [t("privacy_keeping_1")] },
    { id: "rights", t: t("privacy_rights"), body: [t("privacy_rights_1", v)] },
  ];
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1">{t("privacy_policy")}</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <nav className="hidden lg:block" aria-label={t("on_this_page")}>
          <ul className="sticky top-32 space-y-2 text-sm">
            {sections.map((s) => <li key={s.id}><Link href={`#${s.id}`} className="link-underline text-ink-600 hover:text-ink-800">{s.t}</Link></li>)}
          </ul>
        </nav>
        <div className="prose-jd max-w-[68ch] text-[17px] text-ink-700">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-32">
              <h2>{s.t}</h2>
              {s.body.map((b) => <p key={b}>{b}</p>)}
            </section>
          ))}
          <p className="text-sm text-ink-500">{t("policy_last_updated")}</p>
        </div>
      </div>
    </div>
  );
}
