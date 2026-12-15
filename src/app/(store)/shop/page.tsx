import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { Breadcrumb, LeafDecor } from "@/components/ui";
import { Reveal } from "@/components/motion";

export const metadata = { title: "Shop All Products" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ concern?: string }> }) {
  const { concern } = await searchParams;
  const products = (await getProducts()).filter((p) => p.category !== "mens-vitality");
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-200 bg-white">
        <LeafDecor className="absolute -right-10 -top-6 h-64 w-64 text-herb-200/50" />
        <div className="container-site relative py-10 md:py-14">
          <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Shop" }]} />
          <Reveal>
            <h1 className="text-h1 mt-4">Shop All Products</h1>
            <p className="mt-3 max-w-2xl text-ink-500">Pure herbal oils, traditional syrups and curated bundles — all with Cash on Delivery across Pakistan.</p>
          </Reveal>
        </div>
      </section>
      <div className="container-site section pt-8">
        <ShopView products={products.map(toShop)} initialConcern={concern} />
      </div>
    </>
  );
}
