import type { MetadataRoute } from "next";
import { categories } from "@/lib/catalog";
import { getConcerns, getPosts } from "@/lib/content";
import { getLiveLanguages } from "@/lib/i18n/server";
import { getProducts } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";

export const revalidate = 3600;

const PAGES: [string, number][] = [
  ["", 1],
  ["/shop", 0.9],
  ["/mens-vitality", 0.9],
  ["/motherhood", 0.9],
  ["/consult", 0.7],
  ["/about", 0.5],
  ["/contact", 0.5],
  ["/faq", 0.5],
  ["/blog", 0.6],
  ["/shipping-returns", 0.3],
  ["/privacy", 0.2],
];

/** Every public page in every live language, with links between the languages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const s = await getSettings();
  if (!s.seo.indexing) return [];
  const site = siteUrl(s);
  const langs = await getLiveLanguages();
  const products = await getProducts();
  const paths: { path: string; priority: number; modified?: string }[] = [
    ...PAGES.map(([path, priority]) => ({ path, priority })),
    ...categories().filter((c) => c.slug !== "mens-vitality" && c.slug !== "motherhood").map((c) => ({ path: `/shop/${c.slug}`, priority: 0.7 })),
    ...products.map((p) => ({ path: `/product/${p.slug}`, priority: 0.8 })),
    ...(await getPosts()).map((p) => ({ path: `/blog/${p.slug}`, priority: 0.5, modified: p.date })),
    ...(await getConcerns()).map((c) => ({ path: `/concern/${c.slug}`, priority: 0.6 })),
  ];
  return paths.flatMap(({ path, priority, modified }) =>
    langs.map((l) => ({
      url: `${site}/${l.code}${path}`,
      lastModified: modified ? new Date(modified) : undefined,
      priority,
      alternates: { languages: Object.fromEntries(langs.map((x) => [x.code, `${site}/${x.code}${path}`])) },
    })),
  );
}
