import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { listOrders } from "@/lib/queries";
import { ORDER_STATUSES } from "@/lib/types";
import { formatPrice, paymentName } from "@/lib/catalog";
import { Card, PageTitle, PaymentPill, StatusPill, fmtDate } from "../../ui";
import { quickStatusAction } from "../../actions";
import { AutoSubmitSelect } from "../../AutoSubmitSelect";

const FILTERS: Record<string, string> = { "": "All", open: "To process", payment: "Payment to check" };

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const orders = await listOrders(status || undefined, q || undefined);
  return (
    <>
      <PageTitle title="Orders" sub={orders.length === 1 ? "1 order" : `${orders.length} orders`} />
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        {["", "open", "payment", ...ORDER_STATUSES].map((s) => (
          <Link key={s || "all"} href={s ? `/admin/orders?status=${encodeURIComponent(s)}` : "/admin/orders"} className={`flex h-10 shrink-0 items-center rounded-full px-4 text-sm md:h-9 md:px-3.5 font-medium ${(status ?? "") === s ? "bg-ink-800 text-white" : "border border-ink-200 bg-white text-ink-700 hover:border-ink-400"}`}>
            {FILTERS[s] ?? s}
          </Link>
        ))}
      </div>
      <form className="mb-4 flex gap-2">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <input name="q" defaultValue={q} placeholder="Search order #, name, phone, city…" className="input max-w-md" />
        <button className="rounded-full bg-ink-800 px-5 text-sm font-semibold text-white">Search</button>
      </form>
      {/* phones: one card per order; the table needs a wide screen */}
      {orders.length ? (
        <ul className="space-y-3 lg:hidden">
          {orders.map((o) => (
            <li key={o.id}>
              <Card className="overflow-hidden">
                <Link href={`/admin/orders/${o.id}`} className="block p-4 active:bg-ink-50">
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0"><span className="block font-semibold text-ink-800">{o.name}</span><span className="block text-sm text-ink-500">{o.phone}, {o.city}</span></span>
                    <span className="shrink-0 font-semibold tabular-nums">{formatPrice(o.total)}</span>
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink-500">
                    <span className="font-mono text-herb-700">{o.orderNo}</span>
                    <span>{fmtDate(o.createdAt)}</span>
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-600">{paymentName(o.payment)} <PaymentPill status={o.paymentStatus} /></span>
                </Link>
                <form action={quickStatusAction} className="flex items-center justify-between gap-3 border-t border-ink-100 px-4 py-2.5">
                  <input type="hidden" name="id" value={o.id} />
                  <StatusPill status={o.status} />
                  <AutoSubmitSelect name="status" defaultValue={o.status} options={[...ORDER_STATUSES]} />
                </form>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
      <Card className={`overflow-hidden ${orders.length ? "max-lg:hidden" : ""}`}>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead className="bg-ink-50 text-left text-[13px] text-ink-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-ink-50">
                    <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold text-herb-700 hover:underline">{o.orderNo}</Link></td>
                    <td className="px-4 py-3 text-ink-500">{fmtDate(o.createdAt)}</td>
                    <td className="px-4 py-3"><span className="font-medium">{o.name}</span><span className="block text-ink-500">{o.phone}</span></td>
                    <td className="px-4 py-3">{o.city}</td>
                    <td className="px-4 py-3"><div className="flex flex-col items-start gap-1">{paymentName(o.payment)}<PaymentPill status={o.paymentStatus} /></div></td>
                    <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3">
                      <form action={quickStatusAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={o.id} />
                        <StatusPill status={o.status} />
                        <AutoSubmitSelect name="status" defaultValue={o.status} options={[...ORDER_STATUSES]} />
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-10 text-center text-ink-500">{q || status ? "No orders match this. Try another filter." : "No orders yet. They appear here as soon as customers check out."}</p>
        )}
      </Card>
    </>
  );
}
