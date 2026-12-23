import { requireAdmin } from "@/lib/auth";
import { listCustomers } from "@/lib/customer";
import { formatPrice } from "@/lib/catalog";
import { Card, PageTitle, fmtDate } from "../../ui";
import { adjustPointsAction } from "../../actions";

export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  await requireAdmin();
  const list = await listCustomers();
  return (
    <>
      <PageTitle title="Customers & Points" sub={`${list.length} registered customer(s)`} />
      {list.length ? (
        <ul className="space-y-3 lg:hidden">
          {list.map((c) => (
            <li key={c.id} className="rounded-2xl border border-ink-200 bg-white p-4 text-sm">
              <p className="font-medium">{c.firstName} {c.lastName}</p>
              <p className="text-ink-500 [overflow-wrap:anywhere]">{c.email}{c.phone ? ` • ${c.phone}` : ""}</p>
              <p className="mt-2">Joined {fmtDate(c.createdAt)} · {c.orders} orders · {formatPrice(c.spent)}</p>
              <p className="mt-1"><b className="text-gold-700">{c.available.toLocaleString("en-PK")} points</b>{c.pending ? <span className="text-ink-500"> (+{c.pending.toLocaleString("en-PK")} pending)</span> : null}</p>
              <form action={adjustPointsAction} className="mt-3 grid grid-cols-[96px_1fr_auto] gap-2 border-t border-ink-100 pt-3">
                <input type="hidden" name="customerId" value={c.id} />
                <input name="points" type="number" placeholder="+/- pts" className="h-10 rounded-lg border border-ink-200 px-2" aria-label={`Points to add or remove for ${c.firstName}`} />
                <input name="note" placeholder="Reason" className="h-10 min-w-0 rounded-lg border border-ink-200 px-2" aria-label="Reason" />
                <button className="h-10 rounded-lg bg-ink-800 px-3 text-xs font-semibold text-white">Apply</button>
              </form>
            </li>
          ))}
        </ul>
      ) : null}
      <Card className={`overflow-hidden ${list.length ? "hidden lg:block" : ""}`}>
        {list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Spent</th>
                  <th className="px-4 py-3 text-right">Points</th>
                  <th className="px-4 py-3">Adjust points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {list.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3"><span className="block font-medium">{c.firstName} {c.lastName}</span><span className="text-ink-500">{c.email}{c.phone ? ` • ${c.phone}` : ""}</span></td>
                    <td className="px-4 py-3 text-ink-500">{fmtDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">{c.orders}</td>
                    <td className="px-4 py-3 text-right">{formatPrice(c.spent)}</td>
                    <td className="px-4 py-3 text-right"><span className="block font-semibold text-gold-700">{c.available.toLocaleString("en-PK")}</span>{c.pending ? <span className="text-xs text-ink-500">+{c.pending.toLocaleString("en-PK")} pending</span> : null}</td>
                    <td className="px-4 py-3">
                      <form action={adjustPointsAction} className="flex gap-2">
                        <input type="hidden" name="customerId" value={c.id} />
                        <input name="points" type="number" placeholder="+/- pts" className="h-9 w-24 rounded-lg border border-ink-200 px-2" aria-label="Points to add or remove" />
                        <input name="note" placeholder="Reason" className="h-9 w-32 rounded-lg border border-ink-200 px-2" aria-label="Reason" />
                        <button className="h-9 rounded-lg bg-ink-800 px-3 text-xs font-semibold text-white">Apply</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-10 text-center text-ink-500">No registered customers yet.</p>
        )}
      </Card>
    </>
  );
}
