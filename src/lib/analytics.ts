import "server-only";
import { getDb } from "./db";

/** What the visit counter records. Nothing here can identify a person. */
export type TrackEvent = {
  type: "view" | "add" | "checkout" | "order";
  vid: string; // random id kept in the visitor's browser
  sid: string; // random id per visit (30 minutes of no activity starts a new one)
  path: string;
  lang: string;
  source: string; // google, facebook, whatsapp, direct… (from UTM tags, ad click ids or the referrer)
  medium: string;
  campaign: string;
  device: "mobile" | "desktop";
  value: number; // rupees, for add / checkout / order
};

let lastCleanup = 0;

export async function recordEvent(e: TrackEvent) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO events (type, vid, sid, path, lang, source, medium, campaign, device, value) VALUES (?,?,?,?,?,?,?,?,?,?)",
    args: [e.type, e.vid, e.sid, e.path, e.lang, e.source, e.medium, e.campaign, e.device, Math.round(e.value)],
  });
  // keep about 13 months
  if (Date.now() - lastCleanup > 86_400_000) {
    lastCleanup = Date.now();
    await db.execute("DELETE FROM events WHERE ts < datetime('now', '-400 days')");
  }
}

const num = (v: unknown) => Number(v ?? 0);

/** Numbers for Admin → Analytics, for the last `days` days. Orders and money come from the orders table. */
export async function getStats(days: number) {
  const db = await getDb();
  const since = `-${Math.max(1, Math.min(400, Math.floor(days)))} days`;
  const one = async (sql: string) => (await db.execute({ sql, args: [since] })).rows[0];
  const many = async (sql: string) => (await db.execute({ sql, args: [since] })).rows;

  const totals = await one(`SELECT COUNT(DISTINCT vid) visitors, COUNT(DISTINCT sid) visits,
      SUM(type='view') views,
      COUNT(DISTINCT CASE WHEN type='add' THEN sid END) addVisits,
      COUNT(DISTINCT CASE WHEN type='checkout' THEN sid END) checkoutVisits,
      COUNT(DISTINCT CASE WHEN type='order' THEN sid END) orderVisits
    FROM events WHERE ts >= datetime('now', ?)`);
  const orders = await one(`SELECT COUNT(*) n, COALESCE(SUM(total),0) revenue FROM orders WHERE status <> 'Cancelled' AND created_at >= datetime('now', ?)`);
  const daily = await many(`SELECT date(ts) d, COUNT(DISTINCT vid) visitors, COUNT(DISTINCT CASE WHEN type='order' THEN sid END) orders FROM events WHERE ts >= datetime('now', ?) GROUP BY d ORDER BY d`);
  const sources = await many(`SELECT source, COUNT(DISTINCT vid) visitors, COUNT(DISTINCT CASE WHEN type='add' THEN sid END) adds, COUNT(DISTINCT CASE WHEN type='order' THEN sid END) orders, COALESCE(SUM(CASE WHEN type='order' THEN value END),0) revenue
    FROM events WHERE ts >= datetime('now', ?) GROUP BY source ORDER BY visitors DESC LIMIT 12`);
  const campaigns = await many(`SELECT source, medium, campaign, COUNT(DISTINCT vid) visitors, COUNT(DISTINCT CASE WHEN type='order' THEN sid END) orders, COALESCE(SUM(CASE WHEN type='order' THEN value END),0) revenue
    FROM events WHERE ts >= datetime('now', ?) AND campaign <> '' GROUP BY source, medium, campaign ORDER BY visitors DESC LIMIT 12`);
  const pages = await many(`SELECT path, COUNT(*) views, COUNT(DISTINCT vid) visitors FROM events WHERE type='view' AND ts >= datetime('now', ?) GROUP BY path ORDER BY views DESC LIMIT 15`);
  const devices = await many(`SELECT device k, COUNT(DISTINCT vid) n FROM events WHERE ts >= datetime('now', ?) GROUP BY device ORDER BY n DESC`);
  const langs = await many(`SELECT lang k, COUNT(DISTINCT vid) n FROM events WHERE ts >= datetime('now', ?) GROUP BY lang ORDER BY n DESC`);

  return {
    visitors: num(totals?.visitors),
    visits: num(totals?.visits),
    views: num(totals?.views),
    addVisits: num(totals?.addVisits),
    checkoutVisits: num(totals?.checkoutVisits),
    orderVisits: num(totals?.orderVisits),
    orders: num(orders?.n),
    revenue: num(orders?.revenue),
    daily: daily.map((r) => ({ d: String(r.d), visitors: num(r.visitors), orders: num(r.orders) })),
    sources: sources.map((r) => ({ source: String(r.source || "direct"), visitors: num(r.visitors), adds: num(r.adds), orders: num(r.orders), revenue: num(r.revenue) })),
    campaigns: campaigns.map((r) => ({ source: String(r.source), medium: String(r.medium), campaign: String(r.campaign), visitors: num(r.visitors), orders: num(r.orders), revenue: num(r.revenue) })),
    pages: pages.map((r) => ({ path: String(r.path), views: num(r.views), visitors: num(r.visitors) })),
    devices: devices.map((r) => ({ k: String(r.k), n: num(r.n) })),
    langs: langs.map((r) => ({ k: String(r.k), n: num(r.n) })),
  };
}
