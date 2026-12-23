import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getProducts } from "@/lib/queries";
import { allCategories, formatPrice } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import type { Product } from "@/lib/types";
import { Card, PageTitle } from "../../ui";
import { toggleProductAction } from "../../actions";
import { btnClass } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Products" };

type SP = Promise<{ saved?: string; q?: string; category?: string; show?: string }>;

const catName = (slug: string) => allCategories().find((c) => c.slug === slug)?.name ?? slug;

function Toggle({ p, field, label }: { p: Product; field: "featured" | "active"; label: string }) {
  return (
    <form action={toggleProductAction}>
      <input type="hidden" name="id" value={p.id} />
      <input type="hidden" name="field" value={field} />
      <button aria-label={`${label}: ${p[field] ? "on" : "off"} for ${p.name}`} aria-pressed={p[field]} className={`relative h-6 w-11 rounded-full transition-colors ${p[field] ? "bg-herb-500" : "bg-ink-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p[field] ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </form>
  );
}

export default async function ProductsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  await getSettings();
  const all = await getProducts({ includeInactive: true, sort: "newest" });
  const q = (sp.q ?? "").trim().toLowerCase();
  const products = all.filter(
    (p) =>
      (!q || p.name.toLowerCase().includes(q) || p.slug.includes(q) || (p.urduName ?? "").includes(q)) &&
      (!sp.category || p.category === sp.category) &&
      (sp.show === "hidden" ? !p.active : sp.show === "low" ? p.stock < 10 : true),
  );
  const filtered = products.length !== all.length;
  return (
    <>
      <PageTitle title="Products" sub={filtered ? `${products.length} of ${all.length} products` : `${all.length} products`} action={<Link href="/admin/products/new" className={btnClass("primary")}><Icon name="plus" size={18} /> Add product</Link>} />
      {sp.saved ? <p className="mb-4 rounded-xl bg-herb-50 p-3 text-sm font-medium text-herb-700">✓ Product saved</p> : null}

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/products">
        <label className="sr-only" htmlFor="pq">Search products</label>
        <input id="pq" name="q" defaultValue={sp.q} placeholder="Search by name…" className="input min-w-0 flex-1 basis-56" />
        <label className="sr-only" htmlFor="pc">Category</label>
        <select id="pc" name="category" defaultValue={sp.category ?? ""} className="input w-auto">
          <option value="">All categories</option>
          {allCategories().map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <label className="sr-only" htmlFor="ps">Show</label>
        <select id="ps" name="show" defaultValue={sp.show ?? ""} className="input w-auto">
          <option value="">All</option>
          <option value="hidden">Hidden only</option>
          <option value="low">Low stock (under 10)</option>
        </select>
        <button className="h-11 rounded-xl border border-ink-300 bg-white px-4 text-sm font-semibold">Filter</button>
        {filtered ? <Link href="/admin/products" className="self-center px-2 text-sm underline">Clear</Link> : null}
      </form>

      {!products.length ? <p className="rounded-2xl border border-ink-200 bg-white p-5 text-sm text-ink-500">No products match. <Link href="/admin/products" className="underline">Show all</Link></p> : null}

      {/* phones: one card per product, everything within reach */}
      <ul className="space-y-3 md:hidden">
        {products.map((p) => (
          <li key={p.id} className="rounded-2xl border border-ink-200 bg-white p-4">
            <div className={`flex gap-3 ${p.active ? "" : "opacity-60"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[0]} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-medium [overflow-wrap:anywhere]">{p.name}</p>
                <p className="text-sm text-ink-500">{catName(p.category)} · {p.size}</p>
                <p className="mt-1 text-sm"><b>{formatPrice(p.price)}</b> · <span className={p.stock < 10 ? "font-semibold text-danger" : ""}>{p.stock} in stock</span></p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-ink-100 pt-3 text-sm">
              <span className="flex items-center gap-2"><Toggle p={p} field="active" label="Visible in store" /> Visible</span>
              <span className="flex items-center gap-2"><Toggle p={p} field="featured" label="Best seller on home" /> Best seller</span>
              <span className="ms-auto flex gap-2">
                {p.active ? <Link href={`/product/${p.slug}`} target="_blank" className="rounded-lg px-3 py-2 text-ink-600 hover:bg-ink-100">View</Link> : null}
                <Link href={`/admin/products/${p.id}`} className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-4 py-2 font-medium text-white"><Icon name="edit" size={14} /> Edit</Link>
              </span>
            </div>
          </li>
        ))}
      </ul>

      {/* wider screens: table */}
      {products.length ? (
        <Card className="hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="hidden px-4 py-3 lg:table-cell">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Best seller</th>
                  <th className="px-4 py-3">Visible</th>
                  <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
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
                    <td className="hidden px-4 py-3 lg:table-cell">{catName(p.category)}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatPrice(p.price)}</td>
                    <td className={`px-4 py-3 text-right font-semibold ${p.stock < 10 ? "text-danger" : ""}`}>{p.stock}</td>
                    <td className="px-4 py-3"><Toggle p={p} field="featured" label="Best seller on home" /></td>
                    <td className="px-4 py-3"><Toggle p={p} field="active" label="Visible in store" /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        {p.active ? <Link href={`/product/${p.slug}`} target="_blank" className="rounded-lg px-2 py-1 text-ink-500 hover:bg-ink-100">View</Link> : null}
                        <Link href={`/admin/products/${p.id}`} className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-3 py-1 font-medium text-white"><Icon name="edit" size={14} /> Edit</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}
    </>
  );
}
