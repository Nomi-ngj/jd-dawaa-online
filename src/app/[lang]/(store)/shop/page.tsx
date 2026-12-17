import { getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { bannerProduct } from "@/lib/banner";
import { toShop } from "@/lib/shop";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { ShopView } from "@/components/ShopView";
import { PackageBanner } from "@/components/PackageBanner";
import { Reveal } from "@/components/motion";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return seoMeta(lang, "products", "/shop");
}

export default async function ShopPage({ params }: P) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  const products = (await getProducts()).filter((p) => p.category !== "mens-vitality").map((p) => localProduct(p, t));
  const raw = await bannerProduct();
  const pkg = raw ? localProduct(raw, t) : null;
  return (
    <>
      {pkg ? <PackageBanner product={pkg} label={t("package_banner_label")} compact t={t} /> : null}
      <section className="container-site pt-16 md:pt-20">
        <Reveal>
          <h1 className="font-display text-[clamp(2.5rem,1.6rem+3vw,4.5rem)] leading-[1.02] tracking-[-0.015em]">{t("products_title")}</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-500">{t("products_intro")}</p>
        </Reveal>
      </section>
      <div className="container-site section pt-10">
        <ShopView products={products.map(toShop)} />
      </div>
    </>
  );
}
