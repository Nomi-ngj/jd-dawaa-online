import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getStats, getTodo, listOrders, listConsultations } from "@/lib/queries";
import { offerReminder } from "@/lib/subscribers";
import { emailMode } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { formatPrice } from "@/lib/catalog";
import { Card, PageTitle, StatusPill, fmtDate } from "../ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  await requireAdmin();
  const [s, todo, orders, consults, settings, mail, offers] = await Promise.all([getStats(), getTodo(), listOrders(), listConsultations(), getSettings(), emailMode(), offerReminder()]);
  const live = process.env.NODE_ENV === "production";
  // a live site that still calls itself localhost gives Google and share previews broken links
  const setup = [
    live && /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(siteUrl(settings) + "/") ? { href: "/admin/seo", title: "Set your website address", text: "It is still localhost, so Google links and share previews don't work." } : null,
    live && mail === "outbox" ? { href: "/admin/emails", title: "Set up email", text: "Customers can order, but can't create an account or reset a password." } : null,
  ].filter((x) => x !== null);
  const waiting = [
    { l: "Orders to process", v: todo.toProcess, i: "box", href: "/admin/orders?status=open" },
    { l: "Payments to check", v: todo.payments, i: "cash", href: "/admin/orders?status=payment" },
    { l: "New consultations", v: todo.consultations, i: "leaf", href: "/admin/consultations" },
    { l: "Low stock (under 10)", v: todo.lowStock, i: "grid", href: "/admin/products" },
  ];
  const numbers = [
    { l: "Orders today", v: s.ordersToday },
    { l: "Revenue this month", v: formatPrice(s.revenueMonth) },
    { l: "All-time revenue", v: formatPrice(s.revenue) },
    { l: "Total orders", v: s.totalOrders },
    { l: "Active products", v: s.products },
  ];
  return (
    <>
      <PageTitle title="Dashboard" sub="What needs you today" />
      {setup.length ? (
        <Card className="mb-6 overflow-hidden">
          <p className="border-b border-ink-200 bg-gold-100 px-5 py-3 text-sm font-semibold text-gold-700">Before you go live</p>
          <ul className="divide-y divide-ink-100">
            {setup.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-ink-50">
                  <span className="text-sm"><span className="font-semibold text-ink-800">{x.title}</span> <span className="block text-ink-500 sm:inline">{x.text}</span></span>
                  <Icon name="chevronRight" size={18} className="shrink-0 text-ink-400" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
      {offers ? (
        <Link href="/admin/offers" className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-gold-500 bg-white px-5 py-4 hover:shadow-[var(--shadow-card)]">
          <span className="flex items-center gap-3 text-sm">
            <Icon name="mail" size={20} className="shrink-0 text-gold-700" />
            <span><span className="font-semibold text-ink-800">Time to send an offer</span> <span className="block text-ink-500 sm:inline">{offers === 1 ? "1 new customer is" : `${offers} new customers are`} waiting for your offers by email.</span></span>
          </span>
          <Icon name="chevronRight" size={18} className="shrink-0 text-ink-400" />
        </Link>
      ) : null}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {waiting.map((c) => (
          <Link key={c.l} href={c.href} className={`rounded-2xl border p-4 transition-shadow hover:shadow-[var(--shadow-card)] sm:p-5 ${c.v ? "border-gold-500 bg-white" : "border-ink-200 bg-white/60"}`}>
            <span className="flex items-center justify-between">
              <span className={`font-display text-[32px] font-bold leading-none ${c.v ? "text-ink-800" : "text-ink-400"}`}>{c.v}</span>
              <Icon name={c.i} size={20} className={c.v ? "text-gold-700" : "text-ink-300"} />
            </span>
            <span className="mt-2 block text-sm text-ink-600">{c.l}</span>
          </Link>
        ))}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 rounded-2xl border border-ink-200 bg-white p-5 sm:grid-cols-3 xl:grid-cols-5">
        {numbers.map((x) => (
          <div key={x.l} className="flex flex-col-reverse">
            <dt className="text-sm text-ink-500">{x.l}</dt>
            <dd className="text-lg font-semibold tabular-nums text-ink-800">{x.v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-ink-200 p-5">
            <h2 className="font-display text-xl font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm font-semibold text-herb-600">View all</Link>
          </div>
          {orders.length ? (
            <ul className="divide-y divide-ink-100">
              {orders.slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-5 py-3 hover:bg-ink-50 sm:grid-cols-[96px_1fr_auto_96px]">
                    <span className="font-mono text-sm font-semibold max-sm:order-3 max-sm:font-normal max-sm:text-ink-500">{o.orderNo}</span>
                    <span className="text-sm font-medium">{o.name} <span className="font-normal text-ink-500">{o.city}</span></span>
                    <span className="max-sm:order-4 max-sm:justify-self-end"><StatusPill status={o.status} /></span>
                    <span className="text-right text-sm font-semibold tabular-nums">{formatPrice(o.total)}</span>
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
