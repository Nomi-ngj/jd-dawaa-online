import { CartPageView } from "@/components/Checkout";
import { getT } from "@/lib/i18n/server";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("your_cart"), robots: { index: false } };
}

export default async function CartPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1 mb-8">{t("your_cart")}</h1>
      <CartPageView />
    </div>
  );
}
