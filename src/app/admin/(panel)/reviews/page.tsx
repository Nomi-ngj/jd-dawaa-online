import { requireAdmin } from "@/lib/auth";
import { getAllReviews } from "@/lib/reviews";
import { getProducts } from "@/lib/queries";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { DeleteButton } from "../../DeleteButton";
import { addReviewAction, deleteReviewAction } from "../../site-actions";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ note?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [reviews, products] = await Promise.all([getAllReviews(), getProducts({ includeInactive: true })]);
  return (
    <>
      <PageTitle title="Reviews" sub="Only real reviews from customers. Product stars, ratings and the reviews on the website come from this list alone." />
      <Note note={sp.note} />

      <form action={addReviewAction} className="mb-8 grid gap-4 rounded-2xl border border-ink-200 bg-white p-5 md:grid-cols-2">
        <h2 className="font-semibold md:col-span-2">Add a review a customer sent you</h2>
        <div>
          <label className="label" htmlFor="productId">Product</label>
          <select id="productId" name="productId" required className="input" defaultValue="">
            <option value="" disabled>Choose…</option>
            {[...products].sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="rating">Stars</label>
          <select id="rating" name="rating" required className="input" defaultValue="5">
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n)} ({n})</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="name">Customer name</label>
          <input id="name" name="name" required maxLength={60} placeholder="Ayesha K." className="input" />
          <p className="mt-1 text-xs text-ink-500">Ask the customer first. A first name and initial is enough.</p>
        </div>
        <div>
          <label className="label" htmlFor="city">City <span className="font-normal text-ink-500">(optional)</span></label>
          <input id="city" name="city" maxLength={40} placeholder="Lahore" className="input" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="text">What they said</label>
          <textarea id="text" name="text" required minLength={5} maxLength={1000} rows={3} className="input !h-auto py-2.5" placeholder="Copy their words, in their language" />
        </div>
        <div>
          <label className="label" htmlFor="orderNo">Order number <span className="font-normal text-ink-500">(optional, for your records)</span></label>
          <input id="orderNo" name="orderNo" maxLength={30} placeholder="JD-…" className="input" />
        </div>
        <div className="flex items-end"><button className="h-11 rounded-xl bg-ink-800 px-5 text-sm font-semibold text-white">Add review</button></div>
      </form>

      <section className="rounded-2xl border border-ink-200 bg-white">
        <h2 className="px-5 pt-5 font-semibold">All reviews ({reviews.length})</h2>
        {reviews.length ? (
          <ul className="divide-y divide-ink-100">
            {reviews.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start justify-between gap-4 p-5">
                <div className="min-w-0 max-w-2xl">
                  <p className="text-sm"><b>{r.name}</b>{r.city ? `, ${r.city}` : ""} · <span className="text-gold-600">{"★".repeat(r.rating)}</span> · {r.product}</p>
                  <p className="mt-1 whitespace-pre-line text-ink-700">{r.text}</p>
                  <p className="mt-1 text-xs text-ink-500">{r.createdAt.slice(0, 10)}{r.orderNo ? ` · ${r.orderNo}` : ""}</p>
                </div>
                <form action={deleteReviewAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <DeleteButton label="Delete" confirm={`Delete ${r.name}'s review?`} />
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-5 text-sm text-ink-500">No reviews yet. The website shows no stars until you add real ones.</p>
        )}
      </section>
    </>
  );
}
