import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { CATEGORIES, categoryBySlug, categoryHref } from "@/lib/catalog";
import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { ShopView } from "@/components/ShopView";
import { Breadcrumb, LeafDecor } from "@/components/ui";
import { Reveal } from "@/components/motion";

export function generateStaticParams() {
  return CATEGORIES.filter((c) => c.slug !== "mens-vitality" && c.slug !== "motherhood").map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = categoryBySlug(category);
  return { title: c?.name ?? "Shop", description: c?.blurb };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (category === "mens-vitality") redirect("/mens-vitality");
  if (category === "motherhood") redirect("/motherhood");
  const c = categoryBySlug(category);
  if (!c) notFound();
  const products = await getProducts({ category });
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-200 bg-white">
        <LeafDecor className="absolute -right-10 -top-6 h-64 w-64 text-herb-200/50" />
        <div className="container-site relative grid items-center gap-8 py-10 md:grid-cols-[1fr_auto] md:py-14">
          <div>
            <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: c.name }]} />
            <Reveal>
              <h1 className="text-h1 mt-4">{c.name}</h1>
              <p className="mt-3 max-w-2xl text-ink-500">{c.blurb}</p>
            </Reveal>
            <div className="mt-5 flex flex-wrap gap-2">
              {CATEGORIES.filter((x) => x.slug !== c.slug).map((x) => (
                <Link key={x.slug} href={(x.slug ? categoryHref(x.slug) : "/shop")} className="rounded-full border border-ink-200 bg-ink-25 px-3.5 py-1.5 text-sm text-ink-700 transition-colors hover:border-herb-300 hover:text-herb-600">
                  {x.name}
                </Link>
              ))}
            </div>
          </div>
          <Reveal delay={0.1} className="hidden h-40 w-56 overflow-hidden rounded-2xl md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt="" className="h-full w-full object-cover" />
          </Reveal>
        </div>
      </section>
      <div className="container-site section pt-8">
        <ShopView products={products.map(toShop)} showCategoryFilter={false} />
      </div>
    </>
  );
}
