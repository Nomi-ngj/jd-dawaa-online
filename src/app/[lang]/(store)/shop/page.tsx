import { getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { bannerProduct } from "@/lib/banner";
import { toShop } from "@/lib/shop";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { seoMeta } from "@/lib/i18n/meta";
import { ShopView } from "@/components/ShopView";
import { PackageStrip } from "@/components/PackageBanner";
import { Reveal, ScrollHeading } from "@/components/motion";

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
      <section className="container-site pt-8 md:pt-14">
        <Reveal>
          <ScrollHeading className="font-display text-[clamp(2.125rem,1.5rem+2.4vw,3.75rem)] leading-[1.02] tracking-[-0.015em]">{t("products_title")}</ScrollHeading>
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-ink-500">{t("products_intro")}</p>
        </Reveal>
      </section>
      {pkg ? <PackageStrip product={pkg} label={t("package_banner_label")} t={t} /> : null}
      <div className="container-site section pt-10">
        <ShopView products={products.map(toShop)} />
      </div>
    </>
  );
}
