// Safety check for the order API. Run against a LOCAL server only:
//   npm run build && npm start   (or npm run dev)
//   node scripts/check-orders.mjs http://localhost:3000
// It creates a few test orders in data/jd.db and removes them again at the end.
import { createClient } from "@libsql/client";
import { randomUUID } from "node:crypto";

const BASE = process.argv[2] || "http://localhost:3000";
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error("Refusing to run: this check only runs against a local server.");
  process.exit(2);
}
const db = createClient({ url: "file:./data/jd.db" });
await db.execute("PRAGMA busy_timeout = 15000"); // the shop writes to the same file
const NOTE = "automated-check";
const base = { firstName: "Test", lastName: "Check", phone: "03001234567", city: "Lahore", area: "Gulberg", address: "House 1, Street 2, Block A", payment: "cod", notes: NOTE };
const post = (body, ip) =>
  fetch(`${BASE}/api/orders`, { method: "POST", headers: { "Content-Type": "application/json", "x-forwarded-for": ip ?? `10.9.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, body: await r.json() }));

let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed++;
};

const rows = (await db.execute("SELECT slug, price, stock, variants FROM products WHERE active = 1 AND stock >= 5 ORDER BY id LIMIT 2")).rows;
if (rows.length < 2) throw new Error("Need two visible products with stock >= 5");
const [a, b] = rows;
const stockBefore = { [a.slug]: Number(a.stock), [b.slug]: Number(b.stock) };

try {
  // 1. a normal order works and the server sets the price
  const r1 = await post({ ...base, items: [{ slug: a.slug, qty: 2 }] });
  check("normal order is accepted", r1.status === 200 && /^JD-/.test(r1.body.orderNo ?? ""), JSON.stringify(r1));
  const o1 = (await db.execute({ sql: "SELECT subtotal FROM orders WHERE order_no = ?", args: [r1.body.orderNo ?? ""] })).rows[0];
  check("subtotal is computed on the server", o1 && Number(o1.subtotal) === Number(a.price) * 2, JSON.stringify(o1));
  const s1 = Number((await db.execute({ sql: "SELECT stock FROM products WHERE slug = ?", args: [a.slug] })).rows[0].stock);
  check("stock goes down by the quantity", s1 === stockBefore[a.slug] - 2, `${stockBefore[a.slug]} -> ${s1}`);

  // 2. more than the stock is refused, and nothing is written
  await db.execute({ sql: "UPDATE products SET stock = 1 WHERE slug = ?", args: [b.slug] });
  const count = async () => Number((await db.execute({ sql: "SELECT COUNT(*) n FROM orders WHERE notes = ?", args: [NOTE] })).rows[0].n);
  const before = await count();
  const r2 = await post({ ...base, items: [{ slug: a.slug, qty: 1 }, { slug: b.slug, qty: 3 }] });
  check("order above stock is refused", r2.status === 400, JSON.stringify(r2));
  const sA = Number((await db.execute({ sql: "SELECT stock FROM products WHERE slug = ?", args: [a.slug] })).rows[0].stock);
  check("refused order changes nothing", (await count()) === before && sA === s1, `orders ${before}->${await count()}, stock ${s1}->${sA}`);

  // 3. the same request sent twice (double click, network retry) makes one order
  const key = randomUUID();
  const ip = "10.8.8.8";
  const [r3, r4] = await Promise.all([post({ ...base, email: "check@example.com", key, items: [{ slug: a.slug, qty: 1 }] }, ip), post({ ...base, email: "check@example.com", key, items: [{ slug: a.slug, qty: 1 }] }, ip)]);
  check("repeat request returns the same order", r3.status === 200 && r4.status === 200 && r3.body.orderNo === r4.body.orderNo, JSON.stringify([r3, r4]));
  const n = Number((await db.execute({ sql: "SELECT COUNT(*) n FROM orders WHERE idem_key = ?", args: [key] })).rows[0].n);
  check("only one order is stored for that request", n === 1, `found ${n}`);

  await new Promise((r) => setTimeout(r, 1500)); // emails go out after the answer
  const mails = Number((await db.execute({ sql: "SELECT COUNT(*) n FROM email_outbox WHERE subject LIKE ?", args: [`%Your order ${r3.body.orderNo}%`] })).rows[0].n);
  check("the customer gets one confirmation email, not two", mails === 1, `found ${mails}`);

  // many customers at the same moment: every order is stored and the stock is exact
  await db.execute({ sql: "UPDATE products SET stock = 40 WHERE slug = ?", args: [a.slug] });
  const rush = await Promise.all(Array.from({ length: 20 }, (_, i) => post({ ...base, items: [{ slug: a.slug, qty: 1 }] }, `10.7.${i}.1`)));
  const left = Number((await db.execute({ sql: "SELECT stock FROM products WHERE slug = ?", args: [a.slug] })).rows[0].stock);
  const nos = new Set(rush.map((r) => r.body.orderNo));
  check("20 orders at the same moment are all stored", rush.every((r) => r.status === 200) && nos.size === 20 && left === 20, `statuses ${rush.map((r) => r.status)}, stock 40 -> ${left}`);

  // the file is busy for a moment (backup, another save): the order waits and is stored, and so is the next one
  const hold = await db.transaction("write");
  const waiting = post({ ...base, items: [{ slug: a.slug, qty: 1 }] });
  await new Promise((r) => setTimeout(r, 1200));
  await hold.rollback();
  await db.execute("PRAGMA busy_timeout = 15000"); // a transaction hands its connection away
  const w1 = await waiting;
  const w2 = await post({ ...base, items: [{ slug: a.slug, qty: 1 }] });
  check("an order waits while the database is busy", w1.status === 200 && w2.status === 200, JSON.stringify([w1, w2]));

  // 4. bad input is refused
  const r5 = await post({ ...base, phone: "123", items: [{ slug: a.slug, qty: 1 }] });
  check("invalid phone is refused", r5.status === 400, JSON.stringify(r5));

  // 5. where a payment screenshot is required, there is no order without one
  const wallet = { ...base, payment: "jazzcash", items: [{ slug: a.slug, qty: 1 }] };
  const r6 = await post(wallet);
  check("wallet order without a screenshot is refused", r6.status === 400, JSON.stringify(r6));
  if (/screenshot/.test(r6.body.error ?? "")) {
    const fd = new FormData();
    fd.append("file", new Blob([Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64")], { type: "image/png" }), "paid.png");
    const { id: proofId } = await (await fetch(`${BASE}/api/payment-proof`, { method: "POST", body: fd })).json();
    const fake = await post({ ...wallet, proofId: "a".repeat(24) + ".png" });
    check("a made-up screenshot is refused", fake.status === 400, JSON.stringify(fake));
    const r7 = await post({ ...wallet, proofId });
    check("wallet order with a screenshot is accepted", r7.status === 200, JSON.stringify(r7));
    const r8 = await post({ ...wallet, proofId });
    check("one screenshot can't pay for two orders", r8.status === 400, JSON.stringify(r8));
  } else console.log("SKIP  screenshot checks (JazzCash is off or doesn't need one)");
} finally {
  // clean up: test orders, their emails and stock
  const ids = (await db.execute({ sql: "SELECT id FROM orders WHERE notes = ?", args: [NOTE] })).rows.map((r) => Number(r.id));
  for (const id of ids) {
    await db.execute({ sql: "DELETE FROM email_outbox WHERE body LIKE '%' || (SELECT order_no FROM orders WHERE id = ?) || '%'", args: [id] });
    await db.execute({ sql: "DELETE FROM order_events WHERE order_id = ?", args: [id] });
    await db.execute({ sql: "DELETE FROM orders WHERE id = ?", args: [id] });
  }
  for (const [slug, stock] of Object.entries(stockBefore)) await db.execute({ sql: "UPDATE products SET stock = ? WHERE slug = ?", args: [stock, slug] });
}
console.log(failed ? `\n${failed} check(s) failed` : "\nAll order checks passed");
process.exit(failed ? 1 : 0);
