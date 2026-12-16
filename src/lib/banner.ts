import "server-only";
import { S } from "./site-settings";
import { getProduct, getProducts } from "./queries";
import type { Product } from "./types";

/** The package shown in the big banner on Home and Products: the one chosen in admin, or a visible bundle. */
export async function bannerProduct(): Promise<Product | null> {
  const slug = S().content.packageSlug;
  const chosen = slug ? await getProduct(slug) : null;
  if (chosen && chosen.active) return chosen;
  return (await getProducts({ category: "bundles", limit: 1 }))[0] ?? (await getProducts({ featured: true, limit: 1 }))[0] ?? null;
}
