import "server-only";
import { createClient, type Client } from "@libsql/client";
import { SEED_PRODUCTS } from "./seed-data";

declare global {
  // eslint-disable-next-line no-var
  var __jdDb: { client: Client; ready: Promise<void> } | undefined;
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
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`,
];

async function init(client: Client) {
  for (const sql of SCHEMA) await client.execute(sql);
  const r = await client.execute("SELECT COUNT(*) AS n FROM products");
  if (Number(r.rows[0].n) === 0) {
    const stmts = SEED_PRODUCTS.map((p) => ({
      sql: `INSERT INTO products (slug,name,urdu_name,category,concerns,size,price,old_price,variants,short,description,benefits,how_to_use,ingredients,precautions,images,badge,rating,reviews,stock,featured)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      args: [
        p.slug, p.name, p.urduName, p.category, JSON.stringify(p.concerns), p.size, p.price, p.oldPrice ?? null,
        JSON.stringify(p.variants ?? []), p.short, p.description, JSON.stringify(p.benefits), p.howToUse,
        p.ingredients, p.precautions, JSON.stringify(p.images), p.badge ?? null, p.rating, p.reviews,
        p.stock ?? 100, p.featured ? 1 : 0,
      ],
    }));
    await client.batch(stmts, "write");
  }
}

export async function getDb(): Promise<Client> {
  if (!global.__jdDb) {
    const client = createClient({
      url: process.env.DATABASE_URL || "file:./data/jd.db",
      authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
    });
    global.__jdDb = { client, ready: init(client) };
  }
  try {
    await global.__jdDb.ready;
  } catch (e) {
    global.__jdDb = undefined;
    throw e;
  }
  return global.__jdDb.client;
}
