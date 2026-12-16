import { getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { bannerProduct } from "@/lib/banner";
import { S } from "@/lib/catalog";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { PackageBanner } from "@/components/PackageBanner";
import { Breadcrumb } from "@/components/ui";
import { Reveal } from "@/components/motion";

export const metadata = { title: "Products" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ concern?: string }> }) {
  const { concern } = await searchParams;
  await getSettings();
  const products = (await getProducts()).filter((p) => p.category !== "mens-vitality");
  const pkg = await bannerProduct();
  return (
    <>
      {pkg ? <PackageBanner product={pkg} label={S().content.packageLabel || "The complete package"} compact /> : null}
      <section className="container-site pt-16 md:pt-20">
        <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Products" }]} />
        <Reveal>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,1.6rem+3vw,4.5rem)] leading-[1.02] tracking-[-0.015em]">Every remedy, one shelf</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-500">Pure oils, traditional syrups and complete packages, all with Cash on Delivery across Pakistan.</p>
        </Reveal>
      </section>
      <div className="container-site section pt-10">
        <ShopView products={products.map(toShop)} initialConcern={concern} />
      </div>
    </>
  );
}
