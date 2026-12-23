import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { listOrders } from "@/lib/queries";
import { ORDER_STATUSES } from "@/lib/types";
import { formatPrice, paymentName } from "@/lib/catalog";
import { Card, PageTitle, PaymentPill, StatusPill, fmtDate } from "../../ui";
import { quickStatusAction } from "../../actions";
import { AutoSubmitSelect } from "../../AutoSubmitSelect";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status, q } = await searchParams;
  const orders = await listOrders(status || undefined, q || undefined);
  return (
    <>
      <PageTitle title="Orders" sub={`${orders.length} order(s)`} />
      <div className="mb-4 flex flex-wrap gap-2">
        {["", ...ORDER_STATUSES].map((s) => (
          <Link key={s || "all"} href={s ? `/admin/orders?status=${encodeURIComponent(s)}` : "/admin/orders"} className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${(status ?? "") === s ? "bg-ink-800 text-white" : "border border-ink-200 bg-white text-ink-700 hover:border-ink-400"}`}>
            {s || "All"}
          </Link>
        ))}
      </div>
      <form className="mb-4 flex gap-2">
        {status ? <input type="hidden" name="status" value={status} /> : null}
        <input name="q" defaultValue={q} placeholder="Search order #, name, phone, city…" className="input max-w-md" />
        <button className="rounded-full bg-ink-800 px-5 text-sm font-semibold text-white">Search</button>
      </form>
      <Card className="overflow-hidden">
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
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
          <p className="p-10 text-center text-ink-500">No orders found.</p>
        )}
      </Card>
    </>
  );
}
