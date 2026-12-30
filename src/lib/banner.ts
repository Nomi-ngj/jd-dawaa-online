import "server-only";
import { S } from "./site-settings";
import { getProduct, getProducts } from "./queries";
import { comingSoon } from "./catalog";
import type { Product } from "./types";

/** The package shown in the big banner on Home and Products: the one chosen in admin, or a visible bundle. */
export async function bannerProduct(): Promise<Product | null> {
  const slug = S().content.packageSlug;
  const chosen = slug ? await getProduct(slug) : null;
  if (chosen && chosen.active && !comingSoon(chosen)) return chosen;
  const forSale = async (f: Parameters<typeof getProducts>[0]) => (await getProducts(f)).find((p) => !comingSoon(p));
  return (await forSale({ category: "bundles" })) ?? (await forSale({ featured: true })) ?? null;
}
