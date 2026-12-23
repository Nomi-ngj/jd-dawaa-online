import { notFound, redirect } from "next/navigation";
import { getSettings } from "@/lib/settings";
import Link from "@/components/Link";
import { categories, categoryBySlug, categoryHref } from "@/lib/catalog";
import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { getT } from "@/lib/i18n/server";
import { localCategory, localProduct } from "@/lib/i18n/localize";
import { alternates } from "@/lib/i18n/meta";
import { ShopView } from "@/components/ShopView";
import { Breadcrumb } from "@/components/ui";
import { Reveal } from "@/components/motion";

type P = { params: Promise<{ lang: string; category: string }> };

export async function generateStaticParams() {
  await getSettings();
  return categories().filter((c) => c.slug !== "mens-vitality" && c.slug !== "motherhood").map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: P) {
  const { lang, category } = await params;
  const base = categoryBySlug(category);
  if (!base) notFound();
  const c = localCategory(base, await getT(lang));
  return { title: c.name, description: c.blurb, alternates: await alternates(lang, `/shop/${category}`) };
}

export default async function CategoryPage({ params }: P) {
  const { lang, category } = await params;
  if (category === "mens-vitality") redirect(`/${lang}/mens-vitality`);
  if (category === "motherhood") redirect(`/${lang}/motherhood`);
  const base = categoryBySlug(category);
  if (!base) notFound();
  const t = await getT(lang);
  const c = localCategory(base, t);
  const products = (await getProducts({ category })).map((p) => localProduct(p, t));
  return (
    <>
      <section className="relative overflow-hidden border-b border-ink-200 bg-ink-25">
        <div className="container-site relative grid items-center gap-8 py-10 md:grid-cols-[1fr_auto] md:py-14">
          <div>
            <Breadcrumb items={[{ href: "/shop", label: t("nav_products") }, { label: c.name }]} />
            <Reveal>
              <h1 className="text-h1 mt-4">{c.name}</h1>
              <p className="mt-3 max-w-2xl text-ink-500">{c.blurb}</p>
            </Reveal>
            <div className="mt-5 flex flex-wrap gap-2">
              {categories().filter((x) => x.slug !== c.slug).map((x) => (
                <Link key={x.slug} href={categoryHref(x.slug)} className="rounded-full border border-ink-200 bg-ink-0 px-3.5 py-1.5 text-sm text-ink-700 transition-colors hover:border-herb-300 hover:text-herb-600">
                  {localCategory(x, t).name}
                </Link>
              ))}
            </div>
          </div>
          <Reveal delay={0.1} className="hidden h-40 w-56 overflow-hidden rounded-[var(--radius-img)] md:block">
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
