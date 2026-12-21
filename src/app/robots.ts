import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";

export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  // a test copy can be hidden from search engines in Admin → Search engines
  if (!s.seo.indexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/*/account", "/*/cart", "/*/checkout", "/*/order/", "/*/wishlist", "/*/search", "/*/track-order"] },
    sitemap: `${siteUrl(s)}/sitemap.xml`,
    host: siteUrl(s),
  };
}
