import "server-only";
import type { Metadata } from "next";
import { getLiveLanguages, getT } from "./server";
import { getSettings } from "../settings";

/** "/shop" in every language, for hreflang links. */
export async function alternates(lang: string, path: string) {
  const langs = await getLiveLanguages();
  const p = path === "/" ? "" : path;
  return {
    canonical: `/${lang}${p}`,
    languages: { ...Object.fromEntries(langs.map((l) => [l.code, `/${l.code}${p}`])), "x-default": `/${langs.find((l) => l.isDefault)?.code ?? lang}${p}` },
  };
}

/** Search title, description and keywords of a page (Admin → Search engines), in the page's language. */
export async function seoMeta(lang: string, id: string, path: string, opts: { absolute?: boolean; image?: string } = {}): Promise<Metadata> {
  const t = await getT(lang);
  const title = t(`seo_${id}_title`);
  const description = t(`seo_${id}_description`);
  const keywords = t(`seo_${id}_keywords`);
  // a page's openGraph replaces the layout's, so the share picture is repeated here (Admin → Search engines)
  const image = opts.image || (await getSettings()).seo.shareImage || "/images/jd-hero-oils-lineup.jpg";
  return {
    title: opts.absolute ? { absolute: title } : title,
    description,
    keywords: keywords.split(",").map((k) => k.trim()).filter(Boolean),
    alternates: await alternates(lang, path),
    openGraph: { title, description, locale: lang, siteName: "JD Dawaa Online", type: "website", url: `/${lang}${path === "/" ? "" : path}`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
