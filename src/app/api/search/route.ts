import { NextResponse } from "next/server";
import { getProducts } from "@/lib/queries";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json({ products: [] });
  const products = await getProducts({ q, limit: 8 });
  return NextResponse.json({ products: products.map((p) => ({ slug: p.slug, name: p.name, category: p.category, image: p.images[0] ?? "", price: p.price })) });
}
