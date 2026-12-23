import { NextResponse } from "next/server";
import { getDefaultLang, getLiveLanguages } from "@/lib/i18n/server";
import { getProducts } from "@/lib/queries";
import { categories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { getConcerns, getPosts } from "@/lib/content";

/** Store pages whose first part after the language is fixed (the rest are listed in `known`). */
const PAGES = ["", "shop", "product", "mens-vitality", "motherhood", "consult", "about", "contact", "faq", "blog", "cart", "checkout", "track-order", "wishlist", "shipping-returns", "search", "account", "order", "concern", "privacy"];

// Used by the middleware: which first parts of an address are languages, and which store addresses exist
// (so a missing or hidden product answers with a real 404).
export async function GET() {
  await getSettings();
  const live = await getLiveLanguages();
  const def = await getDefaultLang();
  const products = await getProducts(); // visible products only
  return NextResponse.json(
    {
      codes: live.map((l) => l.code),
      default: def?.code ?? "en",
      pages: PAGES,
      known: {
        product: products.map((p) => p.slug),
        shop: categories().map((c) => c.slug),
        blog: (await getPosts()).map((p) => p.slug),
        concern: (await getConcerns()).map((c) => c.slug),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
