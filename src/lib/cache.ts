import "server-only";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";

/**
 * Store-wide cache.
 *
 * Everything the storefront reads from the database (products, site settings) is cached and
 * pages are kept ready-made. The cache is refreshed the moment something changes:
 *
 *   - wrap a new read with   cached(fn, [TAG])            (see getProducts / getSettings)
 *   - after any write call   refreshStore(TAG, ...)       (see saveProduct / saveSettings / createOrder)
 *
 * Do both for every new feature that shows data to customers, and it never shows stale data.
 */
export const TAG = {
  products: "products",
  settings: "settings",
  texts: "texts", // languages and translations
  content: "content", // articles, questions, remedies
} as const;
export type CacheTag = (typeof TAG)[keyof typeof TAG];

/** Safety net: even if a refresh is ever missed, cached data is re-read after this many seconds. */
export const MAX_AGE = 3600;

export function cached<A extends unknown[], R>(fn: (...args: A) => Promise<R>, key: string, tags: CacheTag[]) {
  return unstable_cache(fn, [key], { tags, revalidate: MAX_AGE });
}

/** Call after changing data customers can see. Refreshes that data and the ready-made pages that use it. */
export function refreshStore(...tags: CacheTag[]) {
  try {
    for (const t of tags) revalidateTag(t);
    revalidatePath("/", "layout");
  } catch {
    // not inside a request (e.g. a script or the build) — nothing is cached there yet
  }
}
