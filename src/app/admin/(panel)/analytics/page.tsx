import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getStats } from "@/lib/analytics";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/site-settings";
import { formatPrice } from "@/lib/catalog";
import { PageTitle } from "../../ui";
import { Note } from "../../Note";
import { UtmBuilder } from "../../UtmBuilder";
import { saveAnalyticsSettings } from "../../site-actions";

export const metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

type SP = Promise<{ days?: string; note?: string }>;
const RANGES = [7, 30, 90];
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "–");

export default async function AnalyticsPage({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 30;
  const s = await getSettings(true);
  const st = await getStats(days);
  const max = Math.max(1, ...st.daily.map((d) => d.visitors));
  const cards = [
    { label: "Visitors", value: st.visitors.toLocaleString("en-PK"), note: `${st.visits.toLocaleString("en-PK")} visits` },
    { label: "Page views", value: st.views.toLocaleString("en-PK"), note: st.visits ? `${(st.views / st.visits).toFixed(1)} per visit` : "" },
    { label: "Orders", value: st.orders.toLocaleString("en-PK"), note: `${pct(st.orderVisits, st.visits)} of visits ordered` },
    { label: "Sales", value: formatPrice(st.revenue), note: st.orders ? `${formatPrice(Math.round(st.revenue / st.orders))} per order` : "Cancelled orders not counted" },
  ];
  const funnel = [
    { label: "Visits", n: st.visits },
    { label: "Added to cart", n: st.addVisits },
    { label: "Reached checkout", n: st.checkoutVisits },
    { label: "Ordered", n: st.orderVisits },
  ];
  return (
    <>
      <PageTitle
        title="Analytics"
        sub="Who visits, where they come from and how many order. No names, phone numbers or IP addresses are stored. Your own visits while signed in to admin are not counted: to test, use a private window."
        action={
          <div className="flex gap-1 rounded-full border border-ink-200 bg-white p-1">
            {RANGES.map((r) => (
              <Link key={r} href={`/admin/analytics?days=${r}`} className={`rounded-full px-4 py-1.5 text-sm font-medium ${r === days ? "bg-ink-800 text-white" : "text-ink-600"}`}>
                {r} days
              </Link>
            ))}
          </div>
        }
      />
      <Note note={sp.note} />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-ink-200 bg-white p-5">
            <p className="text-sm text-ink-500">{c.label}</p>
            <p className="mt-1 font-display text-3xl">{c.value}</p>
            <p className="mt-1 text-xs text-ink-500">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section className="rounded-2xl border border-ink-200 bg-white p-5">
          <h2 className="mb-4 font-semibold">Visitors per day</h2>
          {st.daily.length ? (
            <div className="flex h-48 items-end gap-1.5 overflow-x-auto pb-1" role="list" aria-label="Visitors per day">
              {st.daily.map((d) => (
                <div key={d.d} role="listitem" className="flex h-full w-full min-w-[22px] max-w-[48px] flex-col items-center justify-end gap-1" title={`${d.d}: ${d.visitors} visitors, ${d.orders} orders`}>
                  <span className="text-[11px] font-medium tabular-nums text-ink-600">{d.visitors}</span>
                  <div className="w-full rounded-t bg-ink-800/80 hover:bg-ink-800" style={{ height: `${Math.max(3, (d.visitors / max) * 100)}%` }} />
                  <span className="text-[10px] tabular-nums text-ink-500">{new Date(`${d.d}T00:00:00`).toLocaleDateString("en-PK", { day: "numeric", month: "short" })}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-500">No visits counted yet in this period.</p>
          )}
        </section>
        <section className="rounded-2xl border border-ink-200 bg-white p-5">
          <h2 className="mb-4 font-semibold">From visit to order</h2>
          <ul className="space-y-3">
            {funnel.map((f) => (
              <li key={f.label}>
                <div className="flex justify-between text-sm"><span>{f.label}</span><span className="font-medium">{f.n.toLocaleString("en-PK")} <span className="text-ink-500">{pct(f.n, st.visits)}</span></span></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full bg-herb-500" style={{ width: st.visits ? `${(f.n / st.visits) * 100}%` : 0 }} /></div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Table title="Where visitors come from" head={["Source", "Visitors", "Added to cart", "Orders", "Sales"]} rows={st.sources.map((r) => [r.source, r.visitors, r.adds, r.orders, formatPrice(r.revenue)])} empty="No visits yet." />
        <Table title="Most viewed pages" head={["Page", "Views", "Visitors"]} rows={st.pages.map((r) => [r.path, r.views, r.visitors])} empty="No visits yet." />
        <Table title="Campaigns (tagged links)" head={["Campaign", "From", "Visitors", "Orders", "Sales"]} rows={st.campaigns.map((r) => [r.campaign, `${r.source}${r.medium ? ` / ${r.medium}` : ""}`, r.visitors, r.orders, formatPrice(r.revenue)])} empty="No tagged links used yet. Make one below." />
        <Table title="Phone or computer, and language" head={["", "Visitors"]} rows={[...st.devices.map((r) => [r.k === "mobile" ? "Phone" : "Computer", r.n]), ...st.langs.map((r) => [`Language: ${r.k}`, r.n])]} empty="No visits yet." />
      </div>

      <section className="mb-6 rounded-2xl border border-ink-200 bg-white p-5">
        <h2 className="mb-1 font-semibold">Make a tracked link</h2>
        <p className="mb-4 text-sm text-ink-500">Use it in posts, ads and WhatsApp messages. The table above then shows how many visitors and orders each one brought.</p>
        <UtmBuilder site={siteUrl(s)} />
      </section>

      <form action={saveAnalyticsSettings} className="grid gap-5 rounded-2xl border border-ink-200 bg-white p-5 md:grid-cols-3">
        <h2 className="font-semibold md:col-span-3">Settings</h2>
        <label className="flex items-start gap-3 text-sm md:col-span-3">
          <input type="checkbox" name="enabled" defaultChecked={s.analytics.enabled} className="mt-1 h-4 w-4" />
          <span><b>Count visits on this website</b><span className="block text-ink-500">Our own counter. It stores no personal details and needs no permission pop-up.</span></span>
        </label>
        <div>
          <label className="label" htmlFor="ga4">Google Analytics id <span className="font-normal text-ink-500">(optional)</span></label>
          <input id="ga4" name="ga4" className="input" placeholder="G-XXXXXXXXXX" defaultValue={s.analytics.ga4} />
        </div>
        <div>
          <label className="label" htmlFor="metaPixel">Meta (Facebook) pixel id <span className="font-normal text-ink-500">(optional)</span></label>
          <input id="metaPixel" name="metaPixel" className="input" placeholder="123456789012345" defaultValue={s.analytics.metaPixel} />
        </div>
        <div>
          <label className="label" htmlFor="tiktokPixel">TikTok pixel id <span className="font-normal text-ink-500">(optional)</span></label>
          <input id="tiktokPixel" name="tiktokPixel" className="input" placeholder="C1ABCDEF2GHIJK" defaultValue={s.analytics.tiktokPixel} />
        </div>
        <p className="text-xs text-ink-500 md:col-span-3">When any of these ids is set, visitors see a short question first, and these outside trackers load only if they accept. Views, add to cart, checkout and purchases are sent to them automatically.</p>
        <div className="md:col-span-3"><button className="h-11 rounded-xl bg-ink-800 px-5 text-sm font-semibold text-white">Save</button></div>
      </form>
    </>
  );
}

function Table({ title, head, rows, empty }: { title: string; head: string[]; rows: (string | number)[][]; empty: string }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-ink-200 bg-white">
      <h2 className="px-5 pt-5 font-semibold">{title}</h2>
      {rows.length ? (
        <div className="overflow-x-auto p-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-xs text-ink-500">
                {head.map((h, i) => <th key={i} className={`px-3 py-2 font-medium ${i ? "text-end" : "text-start"}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-ink-100">
                  {r.map((c, j) => <td key={j} className={`px-3 py-2 ${j ? "text-end tabular-nums" : "max-w-[220px] truncate"}`}>{typeof c === "number" ? c.toLocaleString("en-PK") : c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-5 pb-5 pt-2 text-sm text-ink-500">{empty}</p>
      )}
    </section>
  );
}
