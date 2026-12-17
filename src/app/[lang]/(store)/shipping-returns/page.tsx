import Link from "@/components/Link";
import { S, formatPrice } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { seoMeta } from "@/lib/i18n/meta";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "shipping", "/shipping-returns");
}

export default async function PolicyPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const v = { free_over: formatPrice(S().store.freeDeliveryOver), fee: formatPrice(S().store.deliveryFee) };
  const sections = [
    { id: "delivery", t: t("policy_delivery"), body: [t("policy_delivery_1"), t("policy_delivery_2"), t("policy_delivery_3", v)] },
    { id: "payment", t: t("policy_payment"), body: [t("policy_payment_1"), t("policy_payment_2")] },
    { id: "packaging", t: t("policy_packaging"), body: [t("policy_packaging_1")] },
    { id: "returns", t: t("policy_returns"), body: [t("policy_returns_1"), t("policy_returns_2"), t("policy_returns_3")] },
    { id: "cancellations", t: t("policy_cancellations"), body: [t("policy_cancellations_1")] },
  ];
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1">{t("shipping_and_returns")}</h1>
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
