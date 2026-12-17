import Link from "@/components/Link";
import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";
import { ShopView } from "@/components/ShopView";
import { Icon } from "@/components/Icon";
import { btnClass } from "@/components/ui";

type P = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("search"), robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: P) {
  const { lang } = await params;
  const { q = "" } = await searchParams;
  const t = await getT(lang);
  const term = q.trim().toLowerCase();
  // search the visitor's language as well as English
  const all = await getProducts();
  const products = term
    ? all.map((p) => ({ raw: p, p: localProduct(p, t) })).filter(({ raw, p }) => [raw.name, raw.short, raw.urduName, raw.category, p.name, p.short].some((x) => x?.toLowerCase().includes(term))).map(({ p }) => p)
    : [];
  return (
    <div className="container-site section pt-12">
      <h1 className="text-h1">{q ? t("results_for", { q }) : t("search")}</h1>
      <div className="mt-8">
        {products.length ? (
          <ShopView products={products.map(toShop)} />
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-ink-0 px-6 py-16 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-herb-50 text-herb-500">
              <Icon name="search" size={28} />
            </span>
            <p className="font-display text-xl font-semibold">{t("no_products_found")}</p>
            <p className="max-w-sm text-ink-500">{t("search_try_another_word")}</p>
            <Link href="/shop" className={btnClass("primary")}>{t("browse_all_products")}</Link>
          </div>
        )}
      </div>
    </div>
  );
}
