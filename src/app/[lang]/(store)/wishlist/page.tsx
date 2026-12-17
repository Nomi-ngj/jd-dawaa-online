import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { WishlistView } from "@/components/WishlistView";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("wishlist"), robots: { index: false } };
}

export default async function WishlistPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const products = (await getProducts()).map((p) => localProduct(p, t));
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1 mb-8">{t("your_wishlist")}</h1>
      <WishlistView products={products.map(toShop)} />
    </div>
  );
}
