import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getStats, listOrders, listConsultations } from "@/lib/queries";
import { formatPrice } from "@/lib/catalog";
import { Card, PageTitle, StatusPill, fmtDate } from "../ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  await requireAdmin();
  const [s, orders, consults] = await Promise.all([getStats(), listOrders(), listConsultations()]);
  const cards = [
    { l: "Orders today", v: s.ordersToday, i: "box", href: "/admin/orders" },
    { l: "To process", v: s.pending, i: "clock", href: "/admin/orders?status=Pending" },
    { l: "Revenue this month", v: formatPrice(s.revenueMonth), i: "cash", href: "/admin/orders" },
    { l: "New consultations", v: s.newConsultations, i: "chat", href: "/admin/consultations" },
    { l: "Total orders", v: s.totalOrders, i: "truck", href: "/admin/orders" },
    { l: "All-time revenue", v: formatPrice(s.revenue), i: "sparkle", href: "/admin/orders" },
    { l: "Active products", v: s.products, i: "grid", href: "/admin/products" },
    { l: "Low stock (<10)", v: s.lowStock, i: "refresh", href: "/admin/products" },
  ];
  return (
    <>
      <PageTitle title="Dashboard" sub="Overview of your store" />
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.l} href={c.href} className="rounded-2xl border border-ink-200 bg-white p-5 transition-shadow hover:shadow-[var(--shadow-card)]">
            <span className="mb-3 grid h-9 w-9 place-items-center rounded-full bg-herb-50 text-herb-600"><Icon name={c.i} size={18} /></span>
            <p className="font-display text-2xl font-bold">{c.v}</p>
            <p className="text-sm text-ink-500">{c.l}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-ink-200 p-5">
            <h2 className="font-display text-xl font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-herb-600">View all</Link>
          </div>
          {orders.length ? (
            <ul className="divide-y divide-ink-100">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center gap-3 px-5 py-3 hover:bg-ink-50">
                    <span className="w-24 font-mono text-sm font-semibold">{o.orderNo}</span>
                    <span className="min-w-[120px] flex-1 text-sm">{o.name} <span className="text-ink-500">• {o.city}</span></span>
                    <StatusPill status={o.status} />
                    <span className="w-24 text-right text-sm font-semibold">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-ink-500">No orders yet. They&apos;ll appear here as soon as customers check out.</p>
          )}
        </Card>
        <Card>
          <div className="flex items-center justify-between border-b border-ink-200 p-5">
            <h2 className="font-display text-xl font-semibold">Latest consultations</h2>
            <Link href="/admin/consultations" className="text-sm font-semibold text-herb-600">View all</Link>
          </div>
          {consults.length ? (
            <ul className="divide-y divide-ink-100">
              {consults.slice(0, 6).map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                  <span><span className="font-semibold">{c.name}</span><span className="block text-ink-500">{c.concern} • {fmtDate(c.createdAt)}</span></span>
                  <StatusPill status={c.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-ink-500">No consultation requests yet.</p>
          )}
        </Card>
      </div>
    </>
  );
}
