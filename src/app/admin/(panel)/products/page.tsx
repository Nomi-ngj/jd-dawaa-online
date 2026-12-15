import Link from "next/link";
import { getProducts } from "@/lib/queries";
import { CATEGORIES, formatPrice } from "@/lib/catalog";
import { Card, PageTitle } from "../../ui";
import { toggleProductAction } from "../../actions";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const products = await getProducts({ includeInactive: true, sort: "newest" });
  return (
    <>
      <PageTitle title="Products" sub={`${products.length} product(s)`} action={<Link href="/admin/products/new" className={btnClass("primary")}><Icon name="plus" size={18} /> Add product</Link>} />
      {saved ? <p className="mb-4 rounded-xl bg-herb-50 p-3 text-sm font-medium text-herb-700">✓ Product saved</p> : null}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Visible</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {products.map((p) => (
                <tr key={p.id} className={p.active ? "" : "opacity-60"}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.images[0]} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      <span><span className="block font-medium">{p.name}</span><span className="text-ink-500">{p.size}</span></span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{CATEGORIES.find((c) => c.slug === p.category)?.name ?? p.category}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(p.price)}</td>
                  <td className={`px-4 py-3 text-right font-semibold ${p.stock < 10 ? "text-danger" : ""}`}>{p.stock}</td>
                  {(["featured", "active"] as const).map((f) => (
                    <td key={f} className="px-4 py-3">
                      <form action={toggleProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="field" value={f} />
                        <button aria-label={`Toggle ${f}`} className={`relative h-6 w-11 rounded-full transition-colors ${p[f] ? "bg-herb-500" : "bg-ink-300"}`}>
                          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p[f] ? "left-[22px]" : "left-0.5"}`} />
                        </button>
                      </form>
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/product/${p.slug}`} target="_blank" className="rounded-lg px-2 py-1 text-ink-500 hover:bg-ink-100">View</Link>
                      <Link href={`/admin/products/${p.id}`} className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-3 py-1 font-medium text-white"><Icon name="edit" size={14} /> Edit</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
