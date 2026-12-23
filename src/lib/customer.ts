import "server-only";
import { createHash, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { sessionKey } from "./secrets";
import { SignJWT, jwtVerify } from "jose";
import { getDb } from "./db";

export const CUSTOMER_COOKIE = "jd_customer";

export type Customer = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  verified: boolean;
  createdAt: string;
};

const secret = () => sessionKey();

/* ---------------- sessions ---------------- */

/** Changes when the password changes, so older sign-ins on other devices stop working. */
const passMark = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 16);
async function markOf(id: number) {
  const r = await (await getDb()).execute({ sql: "SELECT password_hash FROM customers WHERE id = ?", args: [id] });
  return r.rows[0] ? passMark(String(r.rows[0].password_hash)) : null;
}

export async function startCustomerSession(id: number) {
  const token = await new SignJWT({ cid: id, role: "customer", pm: await markOf(id) }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(await secret());
  (await cookies()).set(CUSTOMER_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function endCustomerSession() {
  (await cookies()).delete(CUSTOMER_COOKIE);
}

export async function currentCustomerId(): Promise<number | null> {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await secret(), { algorithms: ["HS256"] });
    if (payload.role !== "customer") return null;
    const mark = await markOf(Number(payload.cid));
    return mark && payload.pm === mark ? Number(payload.cid) : null;
  } catch {
    return null;
  }
}

export async function currentCustomer(): Promise<Customer | null> {
  const id = await currentCustomerId();
  return id ? getCustomer(id) : null;
}

/* ---------------- customers ---------------- */

type Row = Record<string, unknown>;
const toCustomer = (r: Row): Customer => ({
  id: Number(r.id),
  firstName: String(r.first_name),
  lastName: String(r.last_name ?? ""),
  email: String(r.email),
  phone: r.phone ? String(r.phone) : null,
  verified: Number(r.verified) === 1,
  createdAt: String(r.created_at),
});

export const normEmail = (e: string) => e.trim().toLowerCase();

export async function getCustomer(id: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM customers WHERE id = ?", args: [id] });
  return r.rows[0] ? toCustomer(r.rows[0] as Row) : null;
}

export async function findCustomerByEmail(email: string) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM customers WHERE email = ?", args: [normEmail(email)] });
  return r.rows[0] ? { ...toCustomer(r.rows[0] as Row), passwordHash: String(r.rows[0].password_hash) } : null;
}

export async function createCustomer(c: { firstName: string; lastName: string; email: string; phone?: string | null; passwordHash: string }) {
  const db = await getDb();
  const r = await db.execute({
    sql: "INSERT INTO customers (first_name, last_name, email, phone, password_hash, verified) VALUES (?,?,?,?,?,1)",
    args: [c.firstName, c.lastName, normEmail(c.email), c.phone || null, c.passwordHash],
  });
  return Number(r.lastInsertRowid);
}

export async function setPassword(id: number, passwordHash: string) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE customers SET password_hash = ? WHERE id = ?", args: [passwordHash, id] });
}

export async function updateProfile(id: number, p: { firstName: string; lastName: string; phone: string | null }) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE customers SET first_name=?, last_name=?, phone=? WHERE id=?", args: [p.firstName, p.lastName, p.phone, id] });
}

export async function listCustomers() {
  const db = await getDb();
  const r = await db.execute(`
    SELECT c.*,
      COALESCE((SELECT SUM(points) FROM points_ledger l WHERE l.customer_id = c.id AND l.status = 'available'), 0) AS available,
      COALESCE((SELECT SUM(points) FROM points_ledger l WHERE l.customer_id = c.id AND l.status = 'pending'), 0) AS pending,
      (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS orders,
      COALESCE((SELECT SUM(total) FROM orders o WHERE o.customer_id = c.id AND o.status != 'Cancelled'), 0) AS spent
    FROM customers c ORDER BY c.id DESC LIMIT 1000`);
  return r.rows.map((x) => ({ ...toCustomer(x as Row), available: Number(x.available), pending: Number(x.pending), orders: Number(x.orders), spent: Number(x.spent) }));
}

/* ---------------- verification codes ---------------- */

export type CodePurpose = "register" | "claim" | "reset";

const hashCode = async (code: string) => createHash("sha256").update(code).update(await secret()).digest("hex");

export async function createCode(email: string, purpose: CodePurpose, payload: Record<string, unknown>) {
  const db = await getDb();
  email = normEmail(email);
  const recent = await db.execute({ sql: "SELECT COUNT(*) n FROM verification_codes WHERE email = ? AND created_at > datetime('now','-1 hour')", args: [email] });
  if (Number(recent.rows[0].n) >= 6) throw new Error("Too many codes requested for this email. Please try again in an hour.");
  await db.execute("DELETE FROM verification_codes WHERE created_at < datetime('now','-2 days')"); // old codes hold personal details
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.execute({ sql: "UPDATE verification_codes SET used = 1 WHERE email = ? AND purpose = ? AND used = 0", args: [email, purpose] });
  await db.execute({
    sql: "INSERT INTO verification_codes (email, purpose, code_hash, payload, expires_at) VALUES (?,?,?,?, datetime('now','+10 minutes'))",
    args: [email, purpose, await hashCode(code), JSON.stringify(payload)],
  });
  return code;
}

/** Re-issue a fresh code with the same payload as the latest pending request. */
export async function reissueCode(email: string, purpose: CodePurpose) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT payload FROM verification_codes WHERE email = ? AND purpose = ? ORDER BY id DESC LIMIT 1", args: [normEmail(email), purpose] });
  if (!r.rows[0]) throw new Error("Please start again.");
  const payload = JSON.parse(String(r.rows[0].payload));
  return { code: await createCode(email, purpose, payload), payload };
}

export async function consumeCode(email: string, purpose: CodePurpose, code: string) {
  const db = await getDb();
  email = normEmail(email);
  const r = await db.execute({
    sql: "SELECT * FROM verification_codes WHERE email = ? AND purpose = ? AND used = 0 ORDER BY id DESC LIMIT 1",
    args: [email, purpose],
  });
  const row = r.rows[0];
  if (!row) throw new Error("This code has expired. Please request a new one.");
  if (String(row.expires_at) < new Date().toISOString().replace("T", " ").slice(0, 19)) throw new Error("This code has expired. Please request a new one.");
  // counted before checking and in one step, so many guesses sent at the same moment can't slip through
  const turn = await db.execute({ sql: "UPDATE verification_codes SET attempts = attempts + 1 WHERE id = ? AND attempts < 5 AND used = 0", args: [row.id] });
  if (!turn.rowsAffected) throw new Error("Too many wrong attempts. Please request a new code.");
  if ((await hashCode(code.trim())) !== String(row.code_hash)) {
    throw new Error("That code isn't right. Please check the email and try again.");
  }
  const mine = await db.execute({ sql: "UPDATE verification_codes SET used = 1 WHERE id = ? AND used = 0", args: [row.id] });
  if (!mine.rowsAffected) throw new Error("This code has expired. Please request a new one.");
  return JSON.parse(String(row.payload)) as Record<string, unknown>;
}

/* ---------------- loyalty points ---------------- */

export async function getBalance(customerId: number) {
  const db = await getDb();
  const r = await db.execute({
    sql: "SELECT COALESCE(SUM(CASE WHEN status='available' THEN points END),0) a, COALESCE(SUM(CASE WHEN status='pending' THEN points END),0) p FROM points_ledger WHERE customer_id = ?",
    args: [customerId],
  });
  return { available: Number(r.rows[0].a), pending: Number(r.rows[0].p) };
}

export async function getLedger(customerId: number) {
  const db = await getDb();
  const r = await db.execute({
    sql: "SELECT l.*, o.order_no FROM points_ledger l LEFT JOIN orders o ON o.id = l.order_id WHERE l.customer_id = ? ORDER BY l.id DESC LIMIT 200",
    args: [customerId],
  });
  return r.rows.map((x) => ({
    id: Number(x.id),
    points: Number(x.points),
    type: String(x.type),
    status: String(x.status),
    note: x.note ? String(x.note) : "",
    orderNo: x.order_no ? String(x.order_no) : null,
    createdAt: String(x.created_at),
  }));
}

export async function addLedger(e: { customerId: number; orderId?: number | null; points: number; type: string; status: string; note?: string }) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO points_ledger (customer_id, order_id, points, type, status, note) VALUES (?,?,?,?,?,?)",
    args: [e.customerId, e.orderId ?? null, e.points, e.type, e.status, e.note ?? null],
  });
}

/** Attach a guest order (and its points) to a customer account. */
export async function claimOrderPoints(orderId: number, customerId: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT id, order_no, status, points_earned, points_status FROM orders WHERE id = ?", args: [orderId] });
  const o = r.rows[0];
  if (!o) throw new Error("Order not found");
  if (String(o.points_status) !== "unclaimed") throw new Error("Points for this order have already been claimed or forfeited.");
  const pts = Number(o.points_earned);
  await db.execute({ sql: "UPDATE orders SET customer_id = ?, points_status = 'claimed' WHERE id = ?", args: [customerId, orderId] });
  if (pts > 0 && String(o.status) !== "Cancelled") {
    await addLedger({ customerId, orderId, points: pts, type: "earn", status: String(o.status) === "Delivered" ? "available" : "pending", note: `Order ${o.order_no}` });
  }
  return pts;
}

export async function forfeitOrderPoints(orderId: number) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE orders SET points_status = 'forfeited' WHERE id = ? AND points_status = 'unclaimed'", args: [orderId] });
}

/** Called when an order's status changes. */
export async function onOrderStatusChange(orderId: number, status: string) {
  const db = await getDb();
  if (status === "Delivered") {
    await db.execute({ sql: "UPDATE points_ledger SET status = 'available' WHERE order_id = ? AND type = 'earn' AND status = 'pending'", args: [orderId] });
  } else if (status === "Cancelled") {
    await db.execute({ sql: "UPDATE points_ledger SET status = 'void' WHERE order_id = ? AND type = 'earn' AND status IN ('pending','available')", args: [orderId] });
    // give back points that were spent on this order (once)
    const spent = await db.execute({ sql: "SELECT customer_id, SUM(points) p FROM points_ledger WHERE order_id = ? AND type IN ('redeem','refund') GROUP BY customer_id", args: [orderId] });
    for (const row of spent.rows) {
      const net = Number(row.p);
      if (net < 0) await addLedger({ customerId: Number(row.customer_id), orderId, points: -net, type: "refund", status: "available", note: "Order cancelled — points returned" });
    }
  } else {
    // moved back from Cancelled/Delivered to an in-progress state
    await db.execute({ sql: "UPDATE points_ledger SET status = 'pending' WHERE order_id = ? AND type = 'earn' AND status IN ('available','void')", args: [orderId] });
  }
}

export async function customerOrders(customerId: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT order_no, status, total, points_earned, points_redeemed, created_at, items FROM orders WHERE customer_id = ? ORDER BY id DESC", args: [customerId] });
  return r.rows.map((x) => ({
    orderNo: String(x.order_no),
    status: String(x.status),
    total: Number(x.total),
    pointsEarned: Number(x.points_earned),
    pointsRedeemed: Number(x.points_redeemed),
    createdAt: String(x.created_at),
    itemCount: (JSON.parse(String(x.items)) as { qty: number }[]).reduce((s, i) => s + i.qty, 0),
  }));
}
