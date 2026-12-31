import { chmod } from "node:fs/promises";
import "server-only";
import { createClient, type Client } from "@libsql/client";
import { MOTHERHOOD_PRODUCTS, SEED_PRODUCTS, STITCH_IMAGES, type SeedProduct } from "./seed-data";
import { DEFAULT_SETTINGS, THEME_PRESETS } from "./site-settings";
import URDU from "./i18n/ur.json";
import { SEED_CONCERNS, SEED_FAQS, SEED_POSTS } from "./seed-content";

declare global {
  // eslint-disable-next-line no-var
  var __jdDb: { client: Client; ready: Promise<void>; schema?: string } | undefined;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    urdu_name TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    concerns TEXT NOT NULL DEFAULT '[]',
    size TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    old_price INTEGER,
    variants TEXT NOT NULL DEFAULT '[]',
    short TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    benefits TEXT NOT NULL DEFAULT '[]',
    how_to_use TEXT NOT NULL DEFAULT '',
    ingredients TEXT NOT NULL DEFAULT '',
    precautions TEXT NOT NULL DEFAULT '',
    images TEXT NOT NULL DEFAULT '[]',
    badge TEXT,
    rating REAL NOT NULL DEFAULT 4.5,
    reviews INTEGER NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 100,
    featured INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    city TEXT NOT NULL,
    area TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL,
    landmark TEXT,
    payment TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    items TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    delivery INTEGER NOT NULL,
    total INTEGER NOT NULL,
    notes TEXT,
    courier TEXT,
    tracking_no TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS consultations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    age TEXT,
    gender TEXT,
    city TEXT,
    concern TEXT NOT NULL,
    description TEXT,
    contact_method TEXT NOT NULL DEFAULT 'WhatsApp',
    preferred_time TEXT,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    message TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'contact',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    password_hash TEXT NOT NULL,
    verified INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  // people who asked for offers by email; active = 0 after they ask to stop
  `CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL DEFAULT '',
    last_name TEXT NOT NULL DEFAULT '',
    lang TEXT NOT NULL DEFAULT 'en',
    source TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    downloaded_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS verification_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    purpose TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    payload TEXT NOT NULL DEFAULT '{}',
    attempts INTEGER NOT NULL DEFAULT 0,
    used INTEGER NOT NULL DEFAULT 0,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS points_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    order_id INTEGER,
    points INTEGER NOT NULL,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'available',
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS email_outbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL,
    error TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS languages (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    dir TEXT NOT NULL DEFAULT 'ltr',
    enabled INTEGER NOT NULL DEFAULT 0,
    is_default INTEGER NOT NULL DEFAULT 0,
    heading_font TEXT,
    body_font TEXT,
    sort INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS texts (
    key TEXT NOT NULL,
    lang TEXT NOT NULL,
    value TEXT NOT NULL,
    PRIMARY KEY (key, lang)
  )`,
  // visit counter: no names, phones, IPs or browser details, only a random visitor id
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ts TEXT NOT NULL DEFAULT (datetime('now')),
    type TEXT NOT NULL,
    vid TEXT NOT NULL,
    sid TEXT NOT NULL,
    path TEXT,
    lang TEXT,
    source TEXT,
    medium TEXT,
    campaign TEXT,
    device TEXT,
    value INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts)`,
  // real customer reviews, added by the shop (e.g. from WhatsApp) — the only source of stars and ratings
  `CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT '',
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    text TEXT NOT NULL,
    order_no TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id)`,
  // articles, remedies and the questions page, edited in admin (texts are English; translations live in texts)
  `CREATE TABLE IF NOT EXISTS content (
    kind TEXT NOT NULL,
    slug TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    visible INTEGER NOT NULL DEFAULT 1,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (kind, slug)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`,
  `CREATE INDEX IF NOT EXISTS idx_ledger_customer ON points_ledger(customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_codes_email ON verification_codes(email, purpose)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
];

// columns added after the first release — added in place on existing databases
const MIGRATIONS: { table: string; column: string; def: string }[] = [
  { table: "products", column: "soon", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "orders", column: "customer_id", def: "INTEGER" },
  { table: "orders", column: "first_name", def: "TEXT" },
  { table: "orders", column: "last_name", def: "TEXT" },
  { table: "orders", column: "discount", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "orders", column: "points_earned", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "orders", column: "points_redeemed", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "orders", column: "points_status", def: "TEXT NOT NULL DEFAULT 'none'" },
  { table: "orders", column: "idem_key", def: "TEXT" },
  // wallet / bank payments: none (cash on delivery) | awaiting | submitted (screenshot sent) | verified | rejected
  { table: "orders", column: "payment_status", def: "TEXT NOT NULL DEFAULT 'none'" },
  { table: "orders", column: "payment_proof", def: "TEXT" },
  { table: "orders", column: "emailed_at", def: "TEXT" }, // when the confirmation emails were handed over
];

/**
 * Only one writer at a time can use the file. After a transaction the library opens a new connection that doesn't wait
 * for its turn, so a save or an order email could fail with "database is locked" while another order was being stored.
 * Waiting happens here, between tries, so the rest of the shop keeps answering. A refused call wrote nothing: safe to repeat.
 */
function waitForTurn(client: Client): Client {
  const retry = async <T,>(run: () => Promise<T>): Promise<T> => {
    const until = Date.now() + 10_000;
    for (let pause = 15; ; pause = Math.min(pause * 1.6, 250)) {
      try {
        return await run();
      } catch (e) {
        if ((e as { code?: string })?.code !== "SQLITE_BUSY" || Date.now() > until) throw e;
        await client.reconnect(); // the refused call stays half-open in the old connection, and the next order couldn't be stored through it
        await new Promise((r) => setTimeout(r, pause + Math.random() * pause));
      }
    }
  };
  const execute = client.execute.bind(client) as (...a: unknown[]) => ReturnType<Client["execute"]>;
  const batch = client.batch.bind(client);
  const transaction = client.transaction.bind(client) as Client["transaction"];
  client.execute = ((...a: unknown[]) => retry(() => execute(...a))) as Client["execute"];
  client.batch = (stmts, mode) => retry(() => batch(stmts, mode));
  client.transaction = ((mode: "write" | "read" | "deferred" = "write") => retry(() => transaction(mode))) as Client["transaction"];
  return client;
}

/** A build runs several workers that open the same file at once: wait for each other instead of failing. */
async function setUp(client: Client, local: boolean) {
  if (local) {
    await client.execute("PRAGMA busy_timeout = 20000");
    // readers keep working while another process writes
    await client.execute("PRAGMA journal_mode = WAL").catch(() => undefined);
    // the file holds customers' details and email keys: only this server's own user may read it
    const file = (process.env.DATABASE_URL || "file:./data/jd.db").replace(/^file:/, "").split("?")[0];
    for (const f of [file, `${file}-wal`, `${file}-shm`]) await chmod(f, 0o600).catch(() => undefined);
  }
  for (let attempt = 1; ; attempt++) {
    try {
      return await init(client);
    } catch (e) {
      const busy = /SQLITE_BUSY|database is locked/i.test(String((e as Error)?.message ?? e));
      if (!busy || attempt >= 6) throw e;
      await new Promise((r) => setTimeout(r, 250 * attempt + Math.random() * 250));
    }
  }
}

/** Products that have a photo of their own box in public/images (jd-box-<slug>.webp). */
const BOX_PRODUCTS = new Set(["almond-oil", "olive-oil", "coconut-oil", "castor-oil", "rose-oil", "amla-oil", "taramira-oil", "kesudraz-hair-oil", "flaxseed-oil", "malkangni-oil", "coriander-oil", "jasmine-oil", "clove-oil", "pain-relief-oil", "levotus-syrup", "king-power-syrup", "king-power-majoon", "salajeet-khas-syrup", "laboob-azam-khas", "pure-oils-collection", "vitality-kit"]);

async function init(client: Client) {
  for (const sql of SCHEMA) await client.execute(sql);
  for (const m of MIGRATIONS) {
    const cols = await client.execute(`PRAGMA table_info(${m.table})`);
    if (!cols.rows.some((r) => r.name === m.column)) {
      // another build worker may add it at the same moment: that is fine
      await client.execute(`ALTER TABLE ${m.table} ADD COLUMN ${m.column} ${m.def}`).catch((e) => {
        if (!/duplicate column/i.test(String((e as Error)?.message))) throw e;
      });
    }
  }
  // one order per checkout request, even when the request is sent twice
  await client.execute("CREATE UNIQUE INDEX IF NOT EXISTS orders_idem_key ON orders(idem_key) WHERE idem_key IS NOT NULL");
  await seedLanguages(client);
  const r = await client.execute("SELECT COUNT(*) AS n FROM products");
  if (Number(r.rows[0].n) === 0) await insertProducts(client, SEED_PRODUCTS, true);
  // one-time extra sample sets (added hidden so the owner can edit them first)
  const flag = await client.execute("SELECT 1 FROM settings WHERE key = 'seed:motherhood'");
  if (!flag.rows.length) {
    await insertProducts(client, MOTHERHOOD_PRODUCTS, false);
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('seed:motherhood', '1')");
  }
  // one-time: swap the old JD mock-up photos (/images/products/...) for the Stitch photos
  const swapped = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:stitch-images'");
  if (!swapped.rows.length) {
    const rows = await client.execute("SELECT id, slug, images FROM products");
    for (const r of rows.rows) {
      const imgs: string[] = JSON.parse(String(r.images || "[]"));
      if (!imgs.some((i) => i.startsWith("/images/products/"))) continue;
      const keep = imgs.filter((i) => !i.startsWith("/images/products/"));
      const next = STITCH_IMAGES[String(r.slug)] ?? keep;
      const merged = [...next, ...keep.filter((i) => !next.includes(i))];
      await client.execute({ sql: "UPDATE products SET images = ? WHERE id = ?", args: [JSON.stringify(merged.length ? merged : ["/images/jd-hero-oils-lineup.jpg"]), Number(r.id)] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:stitch-images', '1')");
  }
  // one-time: stores still on the old default look move to the new premium default (Shahi Dawakhana)
  const premium = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:premium-theme'");
  if (!premium.rows.length) {
    const site = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    if (site.rows.length) {
      try {
        const saved = JSON.parse(String(site.rows[0].value));
        if (!saved.theme || saved.theme.preset === "bottle-glass") {
          saved.theme = { ...(saved.theme ?? {}), preset: THEME_PRESETS[0].id, ...THEME_PRESETS[0].theme };
          await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(saved)] });
        }
      } catch {}
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:premium-theme', '1')");
  }
  // first run: copy the starting articles, remedies and questions into the database
  const kinds = await client.execute("SELECT kind, COUNT(*) n FROM content GROUP BY kind");
  const have = new Set(kinds.rows.map((r) => String(r.kind)));
  const seed: { sql: string; args: (string | number)[] }[] = [];
  const row = (kind: string, slug: string, sort: number, data: unknown) => ({ sql: "INSERT OR IGNORE INTO content (kind, slug, sort, visible, data) VALUES (?,?,?,1,?)", args: [kind, slug, sort, JSON.stringify(data)] });
  if (!have.has("post")) SEED_POSTS.forEach((p, i) => seed.push(row("post", p.slug, i, p)));
  if (!have.has("concern")) SEED_CONCERNS.forEach((c, i) => seed.push(row("concern", c.slug, i, c)));
  if (!have.has("faqs")) seed.push(row("faqs", "all", 0, SEED_FAQS));
  if (seed.length) await client.batch(seed, "write");
  // stars and review counts always equal the real reviews (the starting product list had made-up numbers);
  // only written when something is off, so start-up stays read-only on a healthy database
  const off = await client.execute(`SELECT 1 FROM products p WHERE p.reviews <> (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id)
    OR p.rating <> COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id), 0) LIMIT 1`);
  if (off.rows.length) {
    await client.execute(`UPDATE products SET
      reviews = (SELECT COUNT(*) FROM reviews r WHERE r.product_id = products.id),
      rating = COALESCE((SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = products.id), 0)`);
  }
  // one-time: texts that had "Rs. 2,000" typed in now follow the free-delivery setting
  const amounts = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:delivery-amounts'");
  if (!amounts.rows.length) {
    const site = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    if (site.rows.length) {
      const v = JSON.parse(String(site.rows[0].value));
      if (v?.content?.announcement === "Free delivery on orders above Rs. 2,000 — Cash on Delivery all over Pakistan") {
        v.content.announcement = "Free delivery on orders above {free_over} — Cash on Delivery all over Pakistan";
        await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(v)] });
      }
    }
    const old: [string, string, string][] = [
      ["announcement_bar", "ur", "2,000 روپے سے زائد کے آرڈر پر مفت ڈیلیوری — پورے پاکستان میں کیش آن ڈیلیوری"],
      ["faq_delivery_2_answer", "ur", "2,000 روپے سے زائد کے آرڈر پر ڈیلیوری مفت ہے۔ ورنہ 200 روپے۔"],
    ];
    for (const [key, lang, value] of old) {
      await client.execute({ sql: "UPDATE texts SET value = ? WHERE key = ? AND lang = ? AND value = ?", args: [URDU[key as keyof typeof URDU] as string, key, lang, value] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:delivery-amounts', '1')");
  }
  // one-time: payment texts that named every method now follow the methods switched on in admin
  const payTexts = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:payment-texts'");
  if (!payTexts.rows.length) {
    const was: Record<string, string> = {"footer_payment_methods": "کیش آن ڈیلیوری، جاز کیش، ایزی پیسہ یا بینک ٹرانسفر سے ادائیگی کریں", "policy_payment_1": "جہاں بھی ہم ڈیلیوری کرتے ہیں وہاں کیش آن ڈیلیوری دستیاب ہے۔", "policy_payment_2": "آپ جاز کیش، ایزی پیسہ یا بینک ٹرانسفر سے بھی ادائیگی کر سکتے ہیں۔ آرڈر کے بعد ہم اکاؤنٹ کی تفصیلات واٹس ایپ پر بھیج دیں گے۔"};
    for (const [key, value] of Object.entries(was)) {
      await client.execute({ sql: "UPDATE texts SET value = ? WHERE key = ? AND lang = 'ur' AND value = ?", args: [URDU[key as keyof typeof URDU] as string, key, value] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:payment-texts', '1')");
  }
  // one-time: delivery texts now say the charge depends on the city
  const cityTexts = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:city-delivery-texts'");
  if (!cityTexts.rows.length) {
    // the starting FAQ answer, if the owner hasn't rewritten it
    const faq = await client.execute("SELECT data FROM content WHERE kind = 'faqs' AND slug = 'all'");
    const data = String(faq.rows[0]?.data ?? "");
    if (data.includes("Delivery is free on orders above {free_over}. Otherwise a flat {fee} applies.")) {
      await client.execute({ sql: "UPDATE content SET data = ? WHERE kind = 'faqs' AND slug = 'all'", args: [data.replace("Delivery is free on orders above {free_over}. Otherwise a flat {fee} applies.", "Delivery is free on orders above {free_over}. Below that, the charge depends on your city (usually {fee}); you see it at checkout before ordering.")] });
    }
    const was: Record<string, string> = {"faq_delivery_2_answer": "{free_over} سے زائد کے آرڈر پر ڈیلیوری مفت ہے۔ ورنہ {fee}۔", "delivery_at_checkout": "ڈیلیوری چارجز چیک آؤٹ پر طے ہوں گے۔ کیش آن ڈیلیوری دستیاب ہے۔", "policy_delivery_3": "{free_over} سے زائد کے آرڈر پر ڈیلیوری مفت ہے۔ ورنہ {fee} ڈیلیوری چارج لگتا ہے۔"};
    for (const [key, value] of Object.entries(was)) {
      await client.execute({ sql: "UPDATE texts SET value = ? WHERE key = ? AND lang = 'ur' AND value = ?", args: [URDU[key as keyof typeof URDU] as string, key, value] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:city-delivery-texts', '1')");
  }
  // one-time: wallet and bank notes now say "send and upload the screenshot" instead of "we'll share details on WhatsApp"
  const payNotes = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:payment-accounts'");
  if (!payNotes.rows.length) {
    const was: Record<string, string> = {"you_chose_payment": "آپ نے {method} منتخب کیا۔ براہ کرم ہمیں واٹس ایپ پر پیغام بھیجیں، ہم ادائیگی کی تفصیلات بھیج دیں گے۔", "pay_jazzcash_note": "اکاؤنٹ کی تفصیلات ہم واٹس ایپ پر بھیجیں گے", "pay_easypaisa_note": "اکاؤنٹ کی تفصیلات ہم واٹس ایپ پر بھیجیں گے", "pay_bank_note": "بینک کی تفصیلات ہم واٹس ایپ پر بھیجیں گے"};
    for (const [key, value] of Object.entries(was)) {
      await client.execute({ sql: "UPDATE texts SET value = ? WHERE key = ? AND lang = 'ur' AND value = ?", args: [URDU[key as keyof typeof URDU] as string, key, value] });
    }
    const site = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    if (site.rows.length) {
      const v = JSON.parse(String(site.rows[0].value));
      const oldNotes = ["We'll share account details on WhatsApp", "We'll share bank details on WhatsApp"];
      let changed = false;
      for (const m of v?.catalog?.payments ?? []) {
        const def = DEFAULT_SETTINGS.catalog.payments.find((d) => d.id === m.id);
        if (def && oldNotes.includes(m.note)) { m.note = def.note; changed = true; }
      }
      if (changed) await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(v)] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:payment-accounts', '1')");
  }
  // one-time: the website address moves from .env to Admin → Search engines (localhost is not worth copying)
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() ?? "";
  if (envUrl && !/localhost|127\.0\.0\.1/.test(envUrl) && !(await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:site-url'")).rows.length) {
    const site = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    const v = site.rows.length ? JSON.parse(String(site.rows[0].value)) : {};
    if (!v.seo?.siteUrl) {
      v.seo = { ...(v.seo ?? {}), siteUrl: envUrl };
      await client.execute({ sql: "INSERT INTO settings (key, value) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", args: [JSON.stringify(v)] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:site-url', '1')");
  }
  // one-time: "and upload the screenshot" leaves the payment notes, since each method now says itself whether it asks for one
  const notes = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:payment-notes'");
  if (!notes.rows.length) {
    await client.execute("UPDATE settings SET value = REPLACE(value, ' and upload the screenshot', '') WHERE key = 'site'");
    await client.execute("UPDATE texts SET value = REPLACE(REPLACE(value, ' اور اسکرین شاٹ اپ لوڈ کریں', ''), ' and upload the screenshot', '') WHERE key LIKE 'pay\\_%\\_note' ESCAPE '\\'");
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:payment-notes', '1')");
  }
  // one-time: the shop is called Jadeed Dawaa (JD already stands for it), so "JD Dawaa" goes from the saved texts and settings too
  const brand = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:jadeed-dawaa'");
  if (!brand.rows.length) {
    const names = [["JD DAWAA", "JADEED DAWAA"], ["JD Dawaa Online", "Jadeed Dawaa"], ["JD Dawaa", "Jadeed Dawaa"], ["جے ڈی دوا آن لائن", "جدید دوا"], ["جے ڈی دوا", "جدید دوا"]];
    for (const [was, now] of names) {
      await client.execute({ sql: "UPDATE texts SET value = REPLACE(value, ?1, ?2) WHERE instr(value, ?1)", args: [was, now] });
      await client.execute({ sql: "UPDATE content SET data = REPLACE(data, ?1, ?2) WHERE instr(data, ?1)", args: [was, now] });
      await client.execute({ sql: "UPDATE settings SET value = REPLACE(value, ?1, ?2) WHERE key = 'site' AND instr(value, ?1)", args: [was, now] });
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:jadeed-dawaa', '1')");
  }
  // one-time: a 1.1 MB product photo now has a 20 KB copy; only that exact path is changed
  const webp = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:webp-images'");
  if (!webp.rows.length) {
    await client.execute("UPDATE products SET images = REPLACE(images, '/images/jd-almond-oil-detail.png', '/images/jd-almond-oil-detail.webp') WHERE images LIKE '%/images/jd-almond-oil-detail.png%'");
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:webp-images', '1')");
  }
  // one-time: photos of the new Jadeed Dawaa boxes take the place of the starting photos.
  // A product or page whose photo the owner uploaded or chose himself stays as it is.
  const boxes = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:box-images'");
  if (!boxes.rows.length) {
    const rows = await client.execute("SELECT id, slug, images FROM products");
    for (const r of rows.rows) {
      const slug = String(r.slug);
      let now: string[] = [];
      try { now = JSON.parse(String(r.images || "[]")); } catch {}
      if (!BOX_PRODUCTS.has(slug) || now.some((i) => !i.startsWith("/images/jd-"))) continue;
      await client.execute({ sql: "UPDATE products SET images = ? WHERE id = ?", args: [JSON.stringify([`/images/jd-box-${slug}.webp`]), Number(r.id)] });
    }
    await client.execute("UPDATE products SET urdu_name = 'روغن جوہرِ کدو' WHERE slug = 'pain-relief-oil' AND urdu_name = 'روغن پین کلر'");
    const site = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    if (site.rows.length) {
      try {
        const v = JSON.parse(String(site.rows[0].value));
        const swap = (o: Record<string, unknown> | undefined, k: string, was: string, next: string) => { if (o && o[k] === was) o[k] = next; };
        const LINEUP = "/images/jd-hero-oils-lineup.jpg";
        swap(v.content, "heroImage", LINEUP, "/images/jd-boxes-oils.webp");
        swap(v.seo, "shareImage", LINEUP, "/images/jd-boxes-share.jpg");
        const pages = v.images ?? v.pages?.images;
        swap(pages, "homeMens", "/images/jd-mens-vitality-jar-roots.jpg", "/images/jd-box-vitality-kit.webp");
        swap(pages, "mensHero", "/images/jd-king-power-syrup-120ml.jpg", "/images/jd-box-king-power-syrup.webp");
        swap(pages, "about", LINEUP, "/images/jd-boxes-oils.webp");
        swap(pages, "orderConfirmed", "/images/jd-herbal-parcel-confirmed.jpg", "/images/jd-box-courier.webp");
        const CATS: Record<string, [string, string]> = {
          "herbal-oils": [LINEUP, "/images/jd-box-pure-oils-collection.webp"],
          "hair-care": ["/images/jd-herbal-hair-oil-blend.jpg", "/images/jd-box-kesudraz-hair-oil.webp"],
          syrups: ["/images/jd-herbal-digestive-syrup.jpg", "/images/jd-box-levotus-syrup.webp"],
          "mens-vitality": ["/images/jd-mens-vitality-jar-roots.jpg", "/images/jd-box-king-power-majoon.webp"],
          bundles: [LINEUP, "/images/jd-box-pure-oils-collection.webp"],
        };
        for (const c of (v.catalog?.categories ?? []) as Record<string, unknown>[]) { const m = CATS[String(c.slug)]; if (m) swap(c, "image", m[0], m[1]); }
        await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(v)] });
      } catch {}
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:box-images', '1')");
  }
  // one-time: the sample "Fertility Support Majoon" becomes Habb-e-Hamal, shown as "coming soon" (no price, not for sale)
  // until its ingredients, dose and price are known. A row the owner already renamed is left alone.
  const habb = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:habb-e-hamal'");
  if (!habb.rows.length) {
    await client.execute({
      sql: `UPDATE products SET slug = 'habb-e-hamal', name = 'Habb-e-Hamal', urdu_name = 'حبِ حمل', size = 'Tablets', price = 0, old_price = NULL, variants = '[]', stock = 100, featured = 0, active = 1, soon = 1, badge = NULL,
              short = ?, description = ?, benefits = ?, how_to_use = ?, ingredients = ?, precautions = ?, images = '["/images/jd-box-habb-e-hamal.webp"]'
            WHERE slug = 'fertility-support-majoon' AND name LIKE '%(sample%'`,
      args: [
        "Unani tablets for women who hope to conceive.",
        "Children are a gift from Allah alone. Ours is only the effort.\n\nThis medicine is for women hoping to conceive. Every woman is different, so results can differ too, and no medicine can promise a pregnancy.",
        JSON.stringify(["For women hoping to conceive", "Taken with our hakeem's advice", "Plain, private packaging"]),
        "Only as directed by our hakeem.",
        "The full list of ingredients will be published here before orders open.",
        "Speak to our hakeem or your doctor before use. Stop as soon as you are pregnant and see a doctor. If you have been trying for a year (six months if you are over 35), both husband and wife should be tested. Not a substitute for medical care.",
      ],
    });
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:habb-e-hamal', '1')");
  }
  // one-time: SperGrow, shown as "coming soon" until its ingredients, dose and price are known
  const sper = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:spergrow'");
  if (!sper.rows.length) {
    await client.execute({
      sql: `INSERT OR IGNORE INTO products (slug,name,urdu_name,category,concerns,size,price,old_price,variants,short,description,benefits,how_to_use,ingredients,precautions,images,badge,rating,reviews,stock,featured,active,soon)
            VALUES ('spergrow','SperGrow','سپر گرو','mens-vitality','["fertility"]','For men',0,NULL,'[]',?,?,?,?,?,?,'["/images/jd-box-spergrow.webp"]',NULL,0,0,100,0,1,1)`,
      args: [
        "A Unani formula for men who hope to become fathers.",
        "When a couple is trying for a child, the husband's health matters as much as the wife's. SperGrow is for men who hope to become fathers.\n\nEvery man is different, so results can differ too, and no medicine can promise a child.",
        JSON.stringify(["For men hoping to become fathers", "Taken with our hakeem's advice", "Plain, private packaging"]),
        "Only as directed by our hakeem.",
        "The full list of ingredients will be published here before orders open.",
        "For men over 18 only. A semen test before you start is a good idea. If you have heart disease, high blood pressure or diabetes, or take regular medicines, ask our hakeem or your doctor first. If you have been trying for a year, both husband and wife should be tested. Not a substitute for medical care.",
      ],
    });
    // the Motherhood page opens with the new box, unless the owner chose another picture
    const saved = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    if (saved.rows.length) {
      try {
        const v = JSON.parse(String(saved.rows[0].value));
        const pics = v.images ?? v.pages?.images;
        if (pics && /^\/images\/jd-rose-oil\.(jpg|webp)$/.test(pics.motherhoodHero)) {
          pics.motherhoodHero = "/images/jd-box-habb-e-hamal.webp";
          await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(v)] });
        }
      } catch {}
    }
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:spergrow', '1')");
  }
  // one-time: the home page's Motherhood picture, unless the owner chose another one
  const homePic = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:home-motherhood-image'");
  if (!homePic.rows.length) {
    const saved = await client.execute("SELECT value FROM settings WHERE key = 'site'");
    try {
      const v = JSON.parse(String(saved.rows[0]?.value ?? "{}"));
      if (/^\/images\/jd-rose-oil\.(jpg|webp)$/.test(v.pages?.images?.homeMotherhood ?? "")) {
        v.pages.images.homeMotherhood = "/images/jd-motherhood-habb-e-hamal.webp";
        await client.execute({ sql: "UPDATE settings SET value = ? WHERE key = 'site'", args: [JSON.stringify(v)] });
      }
    } catch {}
    await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:home-motherhood-image', '1')");
  }
  // one-time, asked for by the owner on 31 Dec 2026: the running shop starts with no stock until he enters the real numbers.
  // The old numbers are kept under "stock:before-2026-12-31". A new, empty shop is left alone.
  const noStock = await client.execute("SELECT 1 FROM settings WHERE key = 'migrate:stock-zero-2026-12-31'");
  if (!noStock.rows.length) {
    if (sper.rows.length) {
      await client.batch(
        [
          "INSERT OR IGNORE INTO settings (key, value) SELECT 'stock:before-2026-12-31', json_group_object(slug, stock) FROM products",
          "UPDATE products SET stock = 0",
          "INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:stock-zero-2026-12-31', '1')",
        ],
        "write",
      );
    } else await client.execute("INSERT OR IGNORE INTO settings (key, value) VALUES ('migrate:stock-zero-2026-12-31', '1')");
  }
}

/** English and Urdu come built in. Urdu texts shipped with the code fill only keys that have no value yet,
 *  so the owner's own edits are never replaced, and new keys in later versions arrive translated. */
async function seedLanguages(client: Client) {
  const has = await client.execute("SELECT COUNT(*) AS n FROM languages");
  if (Number(has.rows[0].n) === 0) {
    await client.batch(
      [
        { sql: "INSERT OR IGNORE INTO languages (code,name,dir,enabled,is_default,sort) VALUES ('en','English','ltr',1,1,0)", args: [] },
        { sql: "INSERT OR IGNORE INTO languages (code,name,dir,enabled,is_default,heading_font,body_font,sort) VALUES ('ur','اردو','rtl',1,0,'Noto Nastaliq Urdu','Noto Nastaliq Urdu',1)", args: [] },
      ],
      "write",
    );
  }
  const ur = await client.execute("SELECT 1 FROM languages WHERE code = 'ur'");
  if (!ur.rows.length) return;
  // add only bundled Urdu texts the database doesn't have yet (never overwrites the owner's edits)
  const have = new Set((await client.execute("SELECT key FROM texts WHERE lang = 'ur'")).rows.map((r) => String(r.key)));
  const stmts = Object.entries(URDU as Record<string, string>)
    .filter(([k, v]) => v && !have.has(k))
    .map(([k, v]) => ({ sql: "INSERT OR IGNORE INTO texts (key, lang, value) VALUES (?, 'ur', ?)", args: [k, v] }));
  for (let i = 0; i < stmts.length; i += 400) await client.batch(stmts.slice(i, i + 400), "write");
}

async function insertProducts(client: Client, list: SeedProduct[], active: boolean) {
  {
    const stmts = list.map((p) => ({
      sql: `INSERT OR IGNORE INTO products (slug,name,urdu_name,category,concerns,size,price,old_price,variants,short,description,benefits,how_to_use,ingredients,precautions,images,badge,rating,reviews,stock,featured,active)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      args: [
        p.slug, p.name, p.urduName, p.category, JSON.stringify(p.concerns), p.size, p.price, p.oldPrice ?? null,
        JSON.stringify(p.variants ?? []), p.short, p.description, JSON.stringify(p.benefits), p.howToUse,
        p.ingredients, p.precautions, JSON.stringify(p.images), p.badge ?? null, p.rating, p.reviews,
        p.stock ?? 100, p.featured ? 1 : 0, active ? 1 : 0,
      ],
    }));
    await client.batch(stmts, "write");
  }
}

/*
 * Fingerprint of the start-up code. `npm run dev` keeps the connection across code updates, so after a
 * `git pull` new columns would be missing ("no column named …"). A different fingerprint runs setUp again.
 */
const CODE_STAMP = `${MIGRATIONS.map((m) => `${m.table}.${m.column}`).join(",")}|${setUp.toString().length}`;

export async function getDb(): Promise<Client> {
  if (global.__jdDb && global.__jdDb.schema !== CODE_STAMP) {
    const { client } = global.__jdDb;
    global.__jdDb = { client, schema: CODE_STAMP, ready: setUp(client, (process.env.DATABASE_URL || "file:./data/jd.db").startsWith("file:")) };
  }
  if (!global.__jdDb) {
    const client = waitForTurn(createClient({
      url: process.env.DATABASE_URL || "file:./data/jd.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    }));
    const url = process.env.DATABASE_URL || "file:./data/jd.db";
    global.__jdDb = { client, schema: CODE_STAMP, ready: setUp(client, url.startsWith("file:")) };
  }
  const db = global.__jdDb;
  try {
    await db.ready;
  } catch (e) {
    global.__jdDb = undefined;
    throw e;
  }
  return db.client;
}
