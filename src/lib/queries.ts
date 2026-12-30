import { randomInt } from "node:crypto";
import "server-only";
import { proofExists } from "./payment-proof";
import { S, asksProof } from "./site-settings";
import type { Row } from "@libsql/client";
import { getDb } from "./db";
import type { Consultation, Order, OrderItem, OrderStatus, Product, Variant } from "./types";
import { deliveryFor, maxRedeemable, pointsFor, pointsValue } from "./catalog";
import { onOrderStatusChange } from "./customer";
import { getSettings } from "./settings";
import { TAG, cached, refreshStore } from "./cache";

const j = <T,>(v: unknown, fallback: T): T => {
  try {
    return v ? (JSON.parse(String(v)) as T) : fallback;
  } catch {
    return fallback;
  }
};

function toProduct(r: Row): Product {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    urduName: String(r.urdu_name ?? ""),
    category: String(r.category),
    concerns: j<string[]>(r.concerns, []),
    size: String(r.size ?? ""),
    price: Number(r.price),
    oldPrice: r.old_price == null ? null : Number(r.old_price),
    variants: j<Variant[]>(r.variants, []),
    short: String(r.short ?? ""),
    description: String(r.description ?? ""),
    benefits: j<string[]>(r.benefits, []),
    howToUse: String(r.how_to_use ?? ""),
    ingredients: String(r.ingredients ?? ""),
    precautions: String(r.precautions ?? ""),
    images: j<string[]>(r.images, []),
    badge: r.badge == null || r.badge === "" ? null : String(r.badge),
    rating: Number(r.rating),
    reviews: Number(r.reviews),
    stock: Number(r.stock),
    featured: Number(r.featured) === 1,
    soon: Number(r.soon) === 1,
    active: Number(r.active) === 1,
    createdAt: String(r.created_at),
  };
}

function toOrder(r: Row): Order {
  return {
    id: Number(r.id),
    orderNo: String(r.order_no),
    name: String(r.name),
    phone: String(r.phone),
    email: r.email ? String(r.email) : null,
    city: String(r.city),
    area: String(r.area ?? ""),
    address: String(r.address),
    landmark: r.landmark ? String(r.landmark) : null,
    payment: String(r.payment),
    status: String(r.status) as OrderStatus,
    items: j<OrderItem[]>(r.items, []),
    subtotal: Number(r.subtotal),
    delivery: Number(r.delivery),
    total: Number(r.total),
    notes: r.notes ? String(r.notes) : null,
    courier: r.courier ? String(r.courier) : null,
    trackingNo: r.tracking_no ? String(r.tracking_no) : null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    customerId: r.customer_id == null ? null : Number(r.customer_id),
    firstName: r.first_name ? String(r.first_name) : String(r.name).split(" ")[0],
    lastName: r.last_name ? String(r.last_name) : String(r.name).split(" ").slice(1).join(" "),
    discount: Number(r.discount ?? 0),
    pointsEarned: Number(r.points_earned ?? 0),
    pointsRedeemed: Number(r.points_redeemed ?? 0),
    pointsStatus: (String(r.points_status ?? "none") as Order["pointsStatus"]),
    paymentStatus: (String(r.payment_status ?? "none") as Order["paymentStatus"]),
    paymentProof: r.payment_proof ? String(r.payment_proof) : null,
  };
}

function toConsultation(r: Row): Consultation {
  return {
    id: Number(r.id),
    name: String(r.name),
    phone: String(r.phone),
    age: r.age ? String(r.age) : null,
    gender: r.gender ? String(r.gender) : null,
    city: r.city ? String(r.city) : null,
    concern: String(r.concern),
    description: r.description ? String(r.description) : null,
    contactMethod: String(r.contact_method),
    preferredTime: r.preferred_time ? String(r.preferred_time) : null,
    status: String(r.status),
    createdAt: String(r.created_at),
  };
}

export type ProductFilter = {
  category?: string;
  concern?: string;
  q?: string;
  sort?: string;
  featured?: boolean;
  includeInactive?: boolean;
  limit?: number;
  slugs?: string[];
};

export async function getProducts(f: ProductFilter = {}): Promise<Product[]> {
  if (f.includeInactive) return loadProducts(f); // admin and order pages: always straight from the database
  return readProducts(JSON.stringify(f));
}

const readProducts = cached(async (key: string) => loadProducts(JSON.parse(key) as ProductFilter), "products:list", [TAG.products]);

async function loadProducts(f: ProductFilter): Promise<Product[]> {
  const db = await getDb();
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (!f.includeInactive) where.push("active = 1");
  if (f.category) {
    where.push("category = ?");
    args.push(f.category);
  }
  if (f.concern) {
    where.push("concerns LIKE ?");
    args.push(`%"${f.concern}"%`);
  }
  if (f.featured) where.push("featured = 1");
  if (f.q) {
    where.push("(name LIKE ? OR short LIKE ? OR urdu_name LIKE ? OR category LIKE ?)");
    const like = `%${f.q}%`;
    args.push(like, like, like, like);
  }
  if (f.slugs && f.slugs.length) {
    where.push(`slug IN (${f.slugs.map(() => "?").join(",")})`);
    args.push(...f.slugs);
  }
  const order =
    f.sort === "price-asc" ? "price ASC" :
    f.sort === "price-desc" ? "price DESC" :
    f.sort === "newest" ? "id DESC" :
    f.sort === "rating" ? "rating DESC" :
    "featured DESC, reviews DESC";
  const sql = `SELECT * FROM products ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${order} ${f.limit ? "LIMIT " + Number(f.limit) : ""}`;
  const r = await db.execute({ sql, args });
  return r.rows.map(toProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  return readProduct(slug);
}

const readProduct = cached(async (slug: string) => loadProduct(slug), "products:one", [TAG.products]);

async function loadProduct(slug: string): Promise<Product | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM products WHERE slug = ?", args: [slug] });
  return r.rows[0] ? toProduct(r.rows[0]) : null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM products WHERE id = ?", args: [id] });
  return r.rows[0] ? toProduct(r.rows[0]) : null;
}

export async function getRelated(p: Product, limit = 4) {
  // men's vitality products are only suggested beside each other, never next to a hair oil (and the other way round)
  const mens = (x: Product) => x.category === "mens-vitality" || x.concerns.includes("energy");
  const score = (x: Product) => (x.category === p.category ? 4 : 0) + (x.concerns.some((c) => p.concerns.includes(c)) ? 2 : 0) + (x.featured ? 1 : 0);
  return (await getProducts())
    .filter((x) => x.slug !== p.slug && mens(x) === mens(p) && x.stock > 0)
    .map((x, i) => ({ x, i, s: score(x) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map((r) => r.x);
}

export type ProductInput = Omit<Product, "id" | "createdAt">;

export async function saveProduct(input: ProductInput, id?: number) {
  const db = await getDb();
  const args = [
    input.slug, input.name, input.urduName, input.category, JSON.stringify(input.concerns), input.size, input.price,
    input.oldPrice, JSON.stringify(input.variants), input.short, input.description, JSON.stringify(input.benefits),
    input.howToUse, input.ingredients, input.precautions, JSON.stringify(input.images), input.badge,
    input.stock, input.featured ? 1 : 0, input.active ? 1 : 0, input.soon ? 1 : 0,
  ];
  // rating and review count are never typed in: they come from real reviews (lib/reviews.ts)
  if (id) {
    await db.execute({
      sql: `UPDATE products SET slug=?,name=?,urdu_name=?,category=?,concerns=?,size=?,price=?,old_price=?,variants=?,short=?,description=?,benefits=?,how_to_use=?,ingredients=?,precautions=?,images=?,badge=?,stock=?,featured=?,active=?,soon=? WHERE id=?`,
      args: [...args, id],
    });
    refreshStore(TAG.products);
    return id;
  }
  const r = await db.execute({
    sql: `INSERT INTO products (slug,name,urdu_name,category,concerns,size,price,old_price,variants,short,description,benefits,how_to_use,ingredients,precautions,images,badge,rating,reviews,stock,featured,active,soon) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,0,?,?,?,?)`,
    args,
  });
  refreshStore(TAG.products);
  return Number(r.lastInsertRowid);
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM products WHERE id = ?", args: [id] });
  refreshStore(TAG.products);
}

/* ---------------- Orders ---------------- */

function makeOrderNo() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[randomInt(chars.length)];
  return "JD-" + s;
}

export type NewOrder = {
  firstName: string;
  lastName: string;
  customerId?: number | null;
  redeemPoints?: number;
  phone: string;
  email?: string | null;
  city: string;
  area: string;
  address: string;
  landmark?: string | null;
  payment: string;
  notes?: string | null;
  /** Random id made once per checkout. The same id twice returns the first order. */
  key?: string;
  /** Payment screenshot uploaded at checkout (wallets and bank transfer). */
  proofId?: string;
  items: { slug: string; size?: string; vi?: number; qty: number }[];
};

type PlacedOrder = { orderNo: string; total: number; orderId: number; earned: number };

export const PAYMENT_OFF = "This payment method isn't available right now. Please choose another.";
export const PROOF_NEEDED = "Please upload the payment screenshot to place your order.";
export const OUT_OF_STOCK = "Some items in your cart are no longer in stock. Please update your cart.";

// Orders are written one at a time, so stock and points can't be spent twice.
let queue: Promise<unknown> = Promise.resolve();
const inFlight = new Map<string, Promise<PlacedOrder>>();

async function orderByKey(key: string): Promise<PlacedOrder | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT id, order_no, total, points_earned FROM orders WHERE idem_key = ?", args: [key] });
  const o = r.rows[0];
  return o ? { orderNo: String(o.order_no), total: Number(o.total), orderId: Number(o.id), earned: Number(o.points_earned) } : null;
}

export function createOrder(input: NewOrder): Promise<PlacedOrder> {
  const key = input.key;
  if (key && inFlight.has(key)) return inFlight.get(key)!;
  const run = queue.then(async () => (key && (await orderByKey(key))) || writeOrder(input));
  queue = run.catch(() => undefined);
  if (key) {
    inFlight.set(key, run);
    run.finally(() => inFlight.delete(key)).catch(() => undefined);
  }
  return run;
}

async function writeOrder(input: NewOrder): Promise<PlacedOrder> {
  const db = await getDb();
  await getSettings();
  const products = await getProducts({ slugs: input.items.map((i) => i.slug) });
  const items: OrderItem[] = [];
  for (const line of input.items) {
    const p = products.find((x) => x.slug === line.slug);
    if (!p) throw new Error(`Product not available: ${line.slug}`);
    // the size option by its number (works in every language), else by its English name
    const v = (line.vi !== undefined ? p.variants[line.vi] : undefined) ?? p.variants.find((x) => x.size === line.size);
    const price = v ? v.price : p.price;
    if (p.soon || price <= 0) throw new Error(OUT_OF_STOCK); // shown as "coming soon", not for sale yet
    const size = v ? v.size : p.size;
    const qty = Math.max(1, Math.min(20, Math.floor(line.qty)));
    items.push({ slug: p.slug, name: p.name, size, price, qty, image: p.images[0] ?? "" });
  }
  if (!items.length) throw new Error("Cart is empty");
  if (!S().catalog.payments.some((m) => m.id === input.payment && m.enabled)) throw new Error(PAYMENT_OFF);
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const wanted = new Map<string, number>();
  for (const i of items) wanted.set(i.slug, (wanted.get(i.slug) ?? 0) + i.qty);

  const tx = await db.transaction("write");
  try {
    // stock is read inside the transaction, so it is the real, current stock
    for (const [slug, qty] of wanted) {
      const r = await tx.execute({ sql: "SELECT stock FROM products WHERE slug = ? AND active = 1", args: [slug] });
      if (!r.rows.length || Number(r.rows[0].stock) < qty) throw new Error(OUT_OF_STOCK);
    }

    // loyalty points: spend (members only) and earn
    let redeemed = 0;
    if (input.customerId && input.redeemPoints && input.redeemPoints > 0) {
      const b = await tx.execute({ sql: "SELECT COALESCE(SUM(CASE WHEN status='available' THEN points END),0) a FROM points_ledger WHERE customer_id = ?", args: [input.customerId] });
      const max = maxRedeemable(Number(b.rows[0].a), subtotal);
      if (input.redeemPoints > max) throw new Error("You can't use that many points on this order.");
      redeemed = Math.floor(input.redeemPoints);
    }
    const discount = pointsValue(redeemed);
    const delivery = deliveryFor(subtotal, input.city); // the charge for the delivery city
    const total = subtotal - discount + delivery;
    const earned = pointsFor(subtotal - discount);
    const pointsStatus = input.customerId ? "claimed" : earned > 0 ? "unclaimed" : "none";
    const name = `${input.firstName} ${input.lastName}`.trim();
    // wallets and bank transfer wait for the admin to check the payment
    const needsProof = asksProof(S().catalog.payments.find((m) => m.id === input.payment));
    const proof = needsProof && input.proofId && (await proofExists(input.proofId)) && !(await tx.execute({ sql: "SELECT 1 FROM orders WHERE payment_proof = ?", args: [input.proofId] })).rows.length ? input.proofId : null;
    if (needsProof && !proof) throw new Error(PROOF_NEEDED); // no screenshot (or one already used for another order), no order
    const paymentStatus = input.payment === "cod" ? "none" : proof ? "submitted" : "awaiting";

    let orderNo = makeOrderNo();
    for (let tries = 0; tries < 5; tries++) {
      const exists = await tx.execute({ sql: "SELECT 1 FROM orders WHERE order_no = ?", args: [orderNo] });
      if (!exists.rows.length) break;
      orderNo = makeOrderNo();
    }
    const r = await tx.execute({
      sql: `INSERT INTO orders (order_no,name,first_name,last_name,phone,email,city,area,address,landmark,payment,items,subtotal,delivery,total,notes,customer_id,discount,points_earned,points_redeemed,points_status,idem_key,payment_status,payment_proof) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      args: [orderNo, name, input.firstName, input.lastName, input.phone, input.email || null, input.city, input.area, input.address, input.landmark || null, input.payment, JSON.stringify(items), subtotal, delivery, total, input.notes || null, input.customerId ?? null, discount, earned, redeemed, pointsStatus, input.key ?? null, paymentStatus, proof],
    });
    const orderId = Number(r.lastInsertRowid);
    await tx.execute({ sql: "INSERT INTO order_events (order_id,status) VALUES (?, 'Pending')", args: [orderId] });
    for (const [slug, qty] of wanted) await tx.execute({ sql: "UPDATE products SET stock = stock - ? WHERE slug = ?", args: [qty, slug] });
    if (input.customerId) {
      const ledger = "INSERT INTO points_ledger (customer_id, order_id, points, type, status, note) VALUES (?,?,?,?,?,?)";
      if (redeemed) await tx.execute({ sql: ledger, args: [input.customerId, orderId, -redeemed, "redeem", "available", `Used on order ${orderNo}`] });
      if (earned) await tx.execute({ sql: ledger, args: [input.customerId, orderId, earned, "earn", "pending", `Order ${orderNo}`] });
    }
    await tx.commit();
    refreshStore(TAG.products); // stock changed
    return { orderNo, total, orderId, earned };
  } catch (e) {
    await tx.rollback().catch(() => undefined);
    throw e;
  } finally {
    tx.close();
  }
}

/** True when an order was placed with this payment method (then it can be switched off, not removed). */
export async function paymentUsed(id: string) {
  return (await (await getDb()).execute({ sql: "SELECT 1 FROM orders WHERE payment = ? LIMIT 1", args: [id] })).rows.length > 0;
}

export async function getOrderByNo(orderNo: string) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM orders WHERE order_no = ?", args: [orderNo.toUpperCase()] });
  return r.rows[0] ? toOrder(r.rows[0]) : null;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM orders WHERE id = ?", args: [id] });
  return r.rows[0] ? toOrder(r.rows[0]) : null;
}

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

export async function trackOrder(orderNo: string, phone: string) {
  const o = await getOrderByNo(orderNo.trim());
  if (!o || digits(o.phone) !== digits(phone)) return null;
  const events = await getOrderEvents(o.id);
  return { order: o, events };
}

export async function getOrderEvents(orderId: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT status, created_at FROM order_events WHERE order_id = ? ORDER BY id", args: [orderId] });
  return r.rows.map((x) => ({ status: String(x.status), at: String(x.created_at) }));
}

export async function listOrders(status?: string, q?: string) {
  const db = await getDb();
  const where: string[] = [];
  const args: string[] = [];
  if (status === "open") where.push("status IN ('Pending','Confirmed','Packed')");
  else if (status === "payment") where.push("payment_status = 'submitted' AND status != 'Cancelled'");
  else if (status) {
    where.push("status = ?");
    args.push(status);
  }
  if (q) {
    where.push("(order_no LIKE ? OR name LIKE ? OR phone LIKE ? OR city LIKE ?)");
    const l = `%${q}%`;
    args.push(l, l, l, l);
  }
  const r = await db.execute({ sql: `SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id DESC LIMIT 500`, args });
  return r.rows.map(toOrder);
}

export async function updateOrder(id: number, data: { status: OrderStatus; courier?: string | null; trackingNo?: string | null }) {
  const db = await getDb();
  const current = await getOrderById(id);
  if (!current) return;
  await db.execute({
    sql: "UPDATE orders SET status=?, courier=?, tracking_no=?, updated_at=datetime('now') WHERE id=?",
    args: [data.status, data.courier || null, data.trackingNo || null, id],
  });
  if (current.status !== data.status) {
    await db.execute({ sql: "INSERT INTO order_events (order_id,status) VALUES (?,?)", args: [id, data.status] });
    await onOrderStatusChange(id, data.status);
  }
}

/* ---------------- Consultations & messages ---------------- */

export async function createConsultation(c: Omit<Consultation, "id" | "status" | "createdAt">) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO consultations (name,phone,age,gender,city,concern,description,contact_method,preferred_time) VALUES (?,?,?,?,?,?,?,?,?)",
    args: [c.name, c.phone, c.age, c.gender, c.city, c.concern, c.description, c.contactMethod, c.preferredTime],
  });
}

export async function listConsultations() {
  const db = await getDb();
  const r = await db.execute("SELECT * FROM consultations ORDER BY id DESC LIMIT 500");
  return r.rows.map(toConsultation);
}

export async function setConsultationStatus(id: number, status: string) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE consultations SET status=? WHERE id=?", args: [status, id] });
}

export async function createMessage(m: { name: string; phone?: string; email?: string; message: string; kind?: string }) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO messages (name,phone,email,message,kind) VALUES (?,?,?,?,?)",
    args: [m.name, m.phone || null, m.email || null, m.message, m.kind || "contact"],
  });
}

export async function listMessages() {
  const db = await getDb();
  const r = await db.execute("SELECT * FROM messages ORDER BY id DESC LIMIT 500");
  return r.rows.map((x) => ({
    id: Number(x.id),
    name: String(x.name),
    phone: x.phone ? String(x.phone) : "",
    email: x.email ? String(x.email) : "",
    message: String(x.message),
    kind: String(x.kind),
    createdAt: String(x.created_at),
  }));
}

/** What is waiting for the owner right now. */
export async function getTodo() {
  const r = (await (await getDb()).execute(`SELECT
    (SELECT COUNT(*) FROM orders WHERE status IN ('Pending','Confirmed','Packed')) AS process,
    (SELECT COUNT(*) FROM orders WHERE payment_status = 'submitted' AND status != 'Cancelled') AS pay,
    (SELECT COUNT(*) FROM consultations WHERE status = 'New') AS consult,
    (SELECT COUNT(*) FROM products WHERE active = 1 AND stock < 10) AS low`)).rows[0];
  return { toProcess: Number(r.process), payments: Number(r.pay), consultations: Number(r.consult), lowStock: Number(r.low) };
}

export async function getStats() {
  const db = await getDb();
  const q = async (sql: string) => Number((await db.execute(sql)).rows[0]?.n ?? 0);
  return {
    ordersToday: await q("SELECT COUNT(*) n FROM orders WHERE date(created_at, '+5 hours') = date('now', '+5 hours')"),
    revenue: await q("SELECT COALESCE(SUM(total),0) n FROM orders WHERE status != 'Cancelled'"),
    revenueMonth: await q("SELECT COALESCE(SUM(total),0) n FROM orders WHERE status != 'Cancelled' AND strftime('%Y-%m', created_at, '+5 hours') = strftime('%Y-%m', 'now', '+5 hours')"),
    totalOrders: await q("SELECT COUNT(*) n FROM orders"),
    products: await q("SELECT COUNT(*) n FROM products WHERE active = 1"),
  };
}
