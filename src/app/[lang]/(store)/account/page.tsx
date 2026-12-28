import Link from "@/components/Link";
import { getT } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import { currentCustomer, customerOrders, getBalance, getLedger } from "@/lib/customer";
import { S, formatPrice, pointsValue } from "@/lib/catalog";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { LogoutButton, ProfileForm } from "@/components/AccountClient";
import { Icon } from "@/components/Icon";
import { ButtonLink } from "@/components/ui";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { title: (await getT(lang))("my_account"), robots: { index: false } };
}

const STATUS_TONE: Record<string, string> = { pending: "bg-gold-100 text-gold-700", available: "bg-herb-50 text-herb-700", void: "bg-ink-100 text-ink-500 line-through" };

export default async function AccountPage({ params }: P) {
  const { lang } = await params;
  const t = await getT(lang);
  const me = await currentCustomer();
  if (!me) redirect(`/${lang}/account/login`);
  const [bal, ledger, orders] = await Promise.all([getBalance(me.id), getLedger(me.id), customerOrders(me.id)]);
  const fmtDate = (s: string) => new Date(s.replace(" ", "T") + "Z").toLocaleDateString(`${lang}-PK`, { dateStyle: "medium", timeZone: "Asia/Karachi" });
  return (
    <div className="container-site section pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-h1">{t("salam_name", { name: me.firstName })}</h1>
          <p className="mt-1 text-ink-500">{me.email}</p>
        </div>
        <LogoutButton />
      </div>

      {/* Points card */}
      <Reveal className="relative mt-8 overflow-hidden rounded-[var(--radius-banner)] bg-ink-800 p-6 text-white md:p-10">
        <div className="relative grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <p className="text-overline text-gold-500">{t("jd_loyalty_points")}</p>
            <p className="mt-2 font-display text-5xl font-bold text-gold-300 md:text-6xl">
              <CountUp to={bal.available} />
            </p>
            <p className="mt-1 text-ink-200">{t("available_worth", { amount: formatPrice(pointsValue(bal.available)) })}</p>
            {bal.pending ? <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink-700 px-3 py-1.5 text-sm text-ink-100"><Icon name="clock" size={16} className="text-gold-500" /> {t("points_pending_unlock", { count: bal.pending.toLocaleString("en-PK") })}</p> : null}
            <div className="mt-6">
              <ButtonLink href="/shop" size="lg">{bal.available >= S().loyalty.minRedeem ? t("shop_and_redeem") : t("shop_and_earn_more")}</ButtonLink>
            </div>
          </div>
          <ul className="space-y-3 rounded-2xl bg-ink-900/60 p-5 text-sm text-ink-100">
            <li className="flex gap-3"><Icon name="star" size={18} className="shrink-0 text-gold-500" fill="currentColor" /> {t("loyalty_rule_earn", { n: S().loyalty.pointsPerRupee, example: (2000 * S().loyalty.pointsPerRupee).toLocaleString("en-PK") })}</li>
            <li className="flex gap-3"><Icon name="cash" size={18} className="shrink-0 text-gold-500" /> {t("loyalty_rule_value", { value: S().loyalty.pointValue.toFixed(2), example: formatPrice(pointsValue(1000)) })}</li>
            <li className="flex gap-3"><Icon name="check" size={18} className="shrink-0 text-gold-500" /> {t("loyalty_rule_redeem", { min: S().loyalty.minRedeem, share: Math.round(S().loyalty.maxShare * 100) })}</li>
            <li className="flex gap-3"><Icon name="truck" size={18} className="shrink-0 text-gold-500" /> {t("loyalty_rule_unlock")}</li>
          </ul>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">{t("my_orders")}</h2>
          {orders.length ? (
            <Stagger className="space-y-3">
              {orders.map((o) => (
                <StaggerItem key={o.orderNo}>
                  <Link href={`/track-order?no=${o.orderNo}`} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink-200 bg-white p-4 transition-shadow hover:shadow-[var(--shadow-card)]">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-herb-50 text-herb-500"><Icon name="box" size={20} /></span>
                    <span className="min-w-[140px] flex-1">
                      <span className="block font-mono font-semibold">{o.orderNo}</span>
                      <span className="text-sm text-ink-500">{fmtDate(o.createdAt)} • {t("n_items", { count: o.itemCount })}</span>
                    </span>
                    <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-700">{t(`status_${o.status.toLowerCase().replace(/\s+/g, "_")}`)}</span>
                    <span className="text-end">
                      <span className="block font-semibold">{formatPrice(o.total)}</span>
                      {o.pointsEarned ? <span className="text-xs text-gold-700">{t("plus_points", { count: o.pointsEarned.toLocaleString("en-PK") })}</span> : null}
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-8 text-center text-ink-500">
              {t("no_orders_yet")} <Link href="/shop" className="font-semibold text-herb-600">{t("start_shopping")}</Link>
            </div>
          )}
        </section>
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">{t("points_history")}</h2>
          {ledger.length ? (
            <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-200 bg-white">
              {ledger.map((l) => (
                <li key={l.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="flex-1">
                    <span className="block font-medium text-ink-800">{t(`ledger_${l.type}`)}{l.orderNo ? ` • ${l.orderNo}` : ""}</span>
                    <span className="text-xs text-ink-500">{l.note} • {fmtDate(l.createdAt)}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_TONE[l.status] ?? ""}`}>{t(`ledger_status_${l.status}`)}</span>
                  <span dir="ltr" className={`w-20 text-end font-semibold tabular-nums ${l.points < 0 ? "text-brand-500" : "text-herb-600"}`}>{l.points > 0 ? "+" : ""}{l.points.toLocaleString("en-PK")}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink-300 bg-white p-8 text-center text-ink-500">{t("points_activity_here")}</div>
          )}
        </section>
      </div>

      <section className="mt-10 rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="mb-4 font-display text-2xl font-semibold">{t("profile")}</h2>
        <ProfileForm firstName={me.firstName} lastName={me.lastName} phone={me.phone ?? ""} email={me.email} />
      </section>
    </div>
  );
}
