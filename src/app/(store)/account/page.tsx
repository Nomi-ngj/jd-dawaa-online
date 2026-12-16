import Link from "next/link";
import { redirect } from "next/navigation";
import { currentCustomer, customerOrders, getBalance, getLedger } from "@/lib/customer";
import { MIN_REDEEM_POINTS, POINTS_PER_RUPEE, POINT_VALUE_RS, formatPrice, pointsValue } from "@/lib/catalog";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { LogoutButton, ProfileForm } from "@/components/AccountClient";
import { Icon } from "@/components/Icon";
import { Breadcrumb, ButtonLink, LeafDecor } from "@/components/ui";

export const metadata = { title: "My Account", robots: { index: false } };

const TYPE_LABEL: Record<string, string> = { earn: "Earned", redeem: "Redeemed", refund: "Returned", bonus: "Bonus", adjust: "Adjustment" };
const STATUS_TONE: Record<string, string> = { pending: "bg-gold-100 text-gold-700", available: "bg-herb-50 text-herb-700", void: "bg-ink-100 text-ink-500 line-through" };

export default async function AccountPage() {
  const me = await currentCustomer();
  if (!me) redirect("/account/login");
  const [bal, ledger, orders] = await Promise.all([getBalance(me.id), getLedger(me.id), customerOrders(me.id)]);
  const fmtDate = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleDateString("en-PK", { dateStyle: "medium" });
  return (
    <div className="container-site section pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "My Account" }]} />
          <h1 className="text-h1 mt-4">Assalam o Alaikum, {me.firstName}</h1>
          <p className="mt-1 text-ink-500">{me.email}</p>
        </div>
        <LogoutButton />
      </div>

      {/* Points card */}
      <Reveal className="relative mt-8 overflow-hidden rounded-[var(--radius-banner)] bg-ink-800 p-6 text-white md:p-10">
        <LeafDecor className="absolute -right-8 -top-8 h-64 w-64 text-gold-500/15" />
        <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-overline text-gold-500">JD Loyalty Points</p>
            <p className="mt-2 font-display text-5xl font-bold text-gold-300 md:text-6xl">
              <CountUp to={bal.available} />
            </p>
            <p className="mt-1 text-ink-200">available • worth {formatPrice(pointsValue(bal.available))}</p>
            {bal.pending ? <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink-700 px-3 py-1.5 text-sm text-ink-100"><Icon name="clock" size={16} className="text-gold-500" /> {bal.pending.toLocaleString("en-PK")} points pending — unlock when your order is delivered</p> : null}
            <div className="mt-6">
              <ButtonLink href="/shop" size="lg">{bal.available >= MIN_REDEEM_POINTS ? "Shop & redeem" : "Shop & earn more"}</ButtonLink>
            </div>
          </div>
          <ul className="space-y-3 rounded-2xl bg-ink-900/60 p-5 text-sm text-ink-100">
            <li className="flex gap-3"><Icon name="star" size={18} className="shrink-0 text-gold-500" fill="currentColor" /> Earn {POINTS_PER_RUPEE} point for every Rs. 1 spent (Rs. 2,000 = {(2000 * POINTS_PER_RUPEE).toLocaleString("en-PK")} points)</li>
            <li className="flex gap-3"><Icon name="cash" size={18} className="shrink-0 text-gold-500" /> Each point = Rs. {POINT_VALUE_RS.toFixed(2)} off — 1,000 points = {formatPrice(pointsValue(1000))}</li>
            <li className="flex gap-3"><Icon name="check" size={18} className="shrink-0 text-gold-500" /> Redeem from {MIN_REDEEM_POINTS} points at checkout (up to 50% of your order)</li>
            <li className="flex gap-3"><Icon name="truck" size={18} className="shrink-0 text-gold-500" /> Points unlock once your order is delivered</li>
          </ul>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">My orders</h2>
          {orders.length ? (
            <Stagger className="space-y-3">
              {orders.map((o) => (
                <StaggerItem key={o.orderNo}>
                  <Link href={`/track-order?no=${o.orderNo}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4 transition-shadow hover:shadow-[var(--shadow-card)]">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-herb-50 text-herb-500"><Icon name="box" size={20} /></span>
                    <span className="min-w-[140px] flex-1">
                      <span className="block font-mono font-semibold">{o.orderNo}</span>
                      <span className="text-sm text-ink-500">{fmtDate(o.createdAt)} • {o.itemCount} item(s)</span>
                    </span>
                    <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-700">{o.status}</span>
                    <span className="text-right">
                      <span className="block font-semibold">{formatPrice(o.total)}</span>
                      {o.pointsEarned ? <span className="text-xs text-gold-700">+{o.pointsEarned.toLocaleString("en-PK")} pts</span> : null}
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-8 text-center text-ink-500">
              No orders yet. <Link href="/shop" className="font-semibold text-herb-600">Start shopping →</Link>
            </div>
          )}
        </section>
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">Points history</h2>
          {ledger.length ? (
            <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-200 bg-white">
              {ledger.map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="flex-1">
                    <span className="block font-medium text-ink-800">{TYPE_LABEL[l.type] ?? l.type}{l.orderNo ? ` • ${l.orderNo}` : ""}</span>
                    <span className="text-xs text-ink-500">{l.note} • {fmtDate(l.createdAt)}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_TONE[l.status] ?? ""}`}>{l.status}</span>
                  <span className={`w-20 text-right font-semibold tabular-nums ${l.points < 0 ? "text-brand-500" : "text-herb-600"}`}>{l.points > 0 ? "+" : ""}{l.points.toLocaleString("en-PK")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-8 text-center text-ink-500">Your points activity will show here.</div>
          )}
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="mb-4 font-display text-2xl font-semibold">Profile</h2>
        <ProfileForm firstName={me.firstName} lastName={me.lastName} phone={me.phone ?? ""} email={me.email} />
      </section>
    </div>
  );
}
