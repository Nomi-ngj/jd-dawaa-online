import Link from "next/link";
import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { Breadcrumb } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { btnClass } from "@/components/ui";

export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const products = q.trim() ? await getProducts({ q: q.trim() }) : [];
  return (
    <div className="container-site section pt-10">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Search" }]} />
      <h1 className="text-h1 mt-4">{q ? <>Results for &ldquo;{q}&rdquo;</> : "Search"}</h1>
      <div className="mt-8">
        {products.length ? (
          <ShopView products={products.map(toShop)} />
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-herb-50 text-herb-500">
              <Icon name="search" size={28} />
            </span>
            <p className="font-display text-xl font-semibold">No products found</p>
            <p className="max-w-sm text-ink-500">Try a different word like &ldquo;almond&rdquo;, &ldquo;hair&rdquo; or &ldquo;syrup&rdquo; — or ask us on WhatsApp.</p>
            <Link href="/shop" className={btnClass("primary")}>Browse all products</Link>
          </div>
        )}
      </div>
    </div>
  );
}
