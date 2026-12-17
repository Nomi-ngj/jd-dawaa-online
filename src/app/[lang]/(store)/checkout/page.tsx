import { CheckoutView } from "@/components/Checkout";
import { Breadcrumb } from "@/components/ui";
import { getT } from "@/lib/i18n/server";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("checkout"), robots: { index: false } };
}

export default async function CheckoutPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/cart", label: t("your_cart") }, { label: t("checkout") }]} />
      <h1 className="text-h1 mb-2 mt-4">{t("checkout")}</h1>
      <p className="mb-8 text-ink-500">{t("checkout_intro")}</p>
      <CheckoutView />
    </div>
  );
}
