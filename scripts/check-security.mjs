// Attacks a LOCAL copy of the shop and fails if anything gets through. Never run it against the live site.
//   npm run build && npm start      then      npm run check:security -- http://localhost:3000
// It adds one test order and removes it again at the end.
import { createClient } from "@libsql/client";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const BASE = process.argv[2] || "http://localhost:3000";
if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE)) {
  console.error("Refusing to run: this check only runs against a local server.");
  process.exit(2);
}
const db = createClient({ url: "file:./data/jd.db" });
await db.execute("PRAGMA busy_timeout = 15000"); // the shop writes to the same file
let failed = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed++;
};
const get = (p, headers = {}) => fetch(BASE + p, { headers, redirect: "manual" });
const post = (p, body, headers = {}) => fetch(BASE + p, { method: "POST", redirect: "manual", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

const SECRET = "Private Lane 77";
const phone = "03009998877";
let orderNo = "";
try {
  // 1. every admin page file must check the login itself
  const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]));
  const files = walk("src/app/admin");
  const pages = files.filter((f) => f.includes("(panel)") && /[\\/]page\.tsx$/.test(f));
  const open = pages.filter((f) => !readFileSync(f, "utf8").includes("await requireAdmin();"));
  check(`all ${pages.length} admin pages check the login themselves`, !open.length, open.join(", "));
  const loose = files
    .filter((f) => f.endsWith("actions.ts"))
    .flatMap((f) => readFileSync(f, "utf8").split(/\nexport async function /).slice(1).map((x) => [f, x]))
    .filter(([, x]) => !/^(loginAction|loginCodeAction|logoutAction)\(/.test(x) && !x.split("\n").slice(1, 3).join("").includes("await requireAdmin()"))
    .map(([f, x]) => `${path.basename(f)}:${x.split("(")[0]}`);
  check("all admin actions check the login first", !loose.length, loose.join(", "));

  // 2. a customer's order stays private
  const item = (await db.execute("SELECT slug, price FROM products WHERE active = 1 AND stock >= 5 ORDER BY id LIMIT 1")).rows[0];
  const o = await post("/api/orders", { firstName: "Test", lastName: "Security", phone, city: "Lahore", area: "Gulberg", address: SECRET, payment: "cod", notes: "automated-check", total: 1, subtotal: 1, items: [{ slug: item.slug, qty: 1, price: 1 }] });
  const placed = await o.json();
  orderNo = placed.orderNo;
  check("test order placed", o.status === 200, JSON.stringify(placed));
  check("price sent by the browser is ignored", placed.total >= Number(item.price), String(placed.total));
  const id = Number((await db.execute({ sql: "SELECT id FROM orders WHERE order_no = ?", args: [orderNo] })).rows[0].id);
  const leaks = [];
  for (const u of [`${id}`, `${id}.0`, `${id}.00`, `${id}.0?_rsc=x`, `%3${String(id)[0]}${String(id).slice(1)}`])
    for (const h of [{}, { RSC: "1" }, { "x-middleware-subrequest": "src/middleware:src/middleware:src/middleware:src/middleware:src/middleware" }]) {
      const t = await (await get(`/admin/orders/${u}`, h)).text();
      if (t.includes(SECRET) || t.includes(phone)) leaks.push(u);
    }
  check("admin order page shows nothing without a login", !leaks.length, leaks.join(", "));
  for (const p of ["/admin", "/admin/orders", "/admin/customers", "/admin/emails", "/admin/account"]) check(`${p} asks for a login`, (await get(p)).status === 307);
  check("typed order cookie doesn't open the order", !(await (await get(`/en/order/${orderNo}`, { Cookie: `jd_order=${orderNo}` })).text()).includes(SECRET));
  const tr = await (await post("/api/track", { orderNo, phone })).text();
  check("tracking works without showing the address", tr.includes(orderNo) && !tr.includes(SECRET), tr.slice(0, 80));
  check("tracking with a wrong phone finds nothing", (await post("/api/track", { orderNo, phone: "03000000000" })).status === 404);

  // 3. requests from other websites, guessing, files
  check("form posted from another website is refused", (await post("/api/messages", {}, { Origin: "https://evil.example" })).status === 403);
  let blocked = 0;
  for (let i = 0; i < 14; i++) if ((await post("/api/account/login", { email: "nobody@example.com", password: "x" + i }, { "x-forwarded-for": `10.8.0.${i}, 10.9.9.9` })).status === 429) blocked++;
  check("password guessing is stopped even with fake addresses", blocked >= 4, `${blocked} blocked`);
  const form = new FormData();
  form.append("file", new Blob(["<svg onload=alert(1)>"], { type: "image/png" }), "x.png");
  check("a fake picture is refused", (await fetch(BASE + "/api/payment-proof", { method: "POST", body: form })).status === 400);
  for (const p of ["/.env", "/data/jd.db", "/uploads/..%2f..%2f.env"]) check(`${p} can't be downloaded`, (await get(p)).status !== 200);
  const h = (await get("/en")).headers;
  check("security headers are on", ["content-security-policy", "x-frame-options", "x-content-type-options", "referrer-policy"].every((k) => h.has(k)));

  // the offers list: only for the admin, only real emails, and no formulas in the file
  check("offers list can't be downloaded without login", [307, 401].includes((await get("/admin/offers/export")).status));
  check("offers sign-up refuses a wrong email", (await post("/api/offers", { email: "=cmd()" })).status === 400);

  // behind the live server's https front (which sends these headers) addresses must stay on the shop's own domain
  const front = { "x-forwarded-host": "shop.example", "x-forwarded-proto": "https" };
  const to = async (p) => (await get(p, front)).headers.get("location") ?? "";
  check("sign-in redirect stays on the shop's address", (await to("/admin")).startsWith("https://shop.example/admin/login"), await to("/admin"));
  check("old links redirect on the shop's address", (await to("/shop")).startsWith("https://shop.example/"), await to("/shop"));
  const none = (await get("/en/product/not-a-product", front)).status;
  check("a missing product answers 404 behind https", none === 404, String(none));
} finally {
  if (orderNo) {
    const r = (await db.execute({ sql: "SELECT id, items FROM orders WHERE order_no = ?", args: [orderNo] })).rows[0];
    for (const i of JSON.parse(String(r.items))) await db.execute({ sql: "UPDATE products SET stock = stock + ? WHERE slug = ?", args: [i.qty, i.slug] });
    await db.execute({ sql: "DELETE FROM order_events WHERE order_id = ?", args: [r.id] });
    await db.execute({ sql: "DELETE FROM orders WHERE id = ?", args: [r.id] });
  }
}
console.log(failed ? `\n${failed} check(s) FAILED` : "\nAll security checks passed");
process.exit(failed ? 1 : 0);
