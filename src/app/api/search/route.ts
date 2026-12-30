import { NextResponse } from "next/server";
import { getProducts } from "@/lib/queries";
import { getLiveLanguages, getT } from "@/lib/i18n/server";
import { localProduct } from "@/lib/i18n/localize";

// Quick search in the header: matches the visitor's language and English, answers in the visitor's language.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
  if (q.length < 2) return NextResponse.json({ products: [] });
  const live = await getLiveLanguages();
  const lang = live.some((l) => l.code === url.searchParams.get("lang")) ? url.searchParams.get("lang")! : live.find((l) => l.isDefault)?.code ?? "en";
  const t = await getT(lang);
  const found = (await getProducts())
    .map((raw) => ({ raw, p: localProduct(raw, t) }))
    .filter(({ raw, p }) => [raw.name, raw.short, raw.urduName, raw.category, p.name, p.short].some((x) => x?.toLowerCase().includes(q)))
    .slice(0, 8);
  return NextResponse.json({ products: found.map(({ p }) => ({ slug: p.slug, name: p.name, category: p.category, image: p.images[0] ?? "", price: p.price, soon: p.soon })) });
}
