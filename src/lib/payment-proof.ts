import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getDb } from "./db";
import { sniff } from "./uploads";

/*
 * Customers' payment screenshots. They can show names, phone and account numbers, so they are kept
 * OUTSIDE the public folders (data/payment-proofs) and only admins can open them (/admin/payment-proofs/…).
 */

const DIR = () => path.join(process.cwd(), "data", "payment-proofs");
const NAME = /^[a-z0-9]{24}\.(jpg|png|webp|avif)$/;
export const MAX_PROOF = 5 * 1024 * 1024;

export const isProofName = (n: string) => NAME.test(n);

/** Saves a screenshot and returns its private file name, or an error message (English; translated in the browser). */
export async function saveProof(f: File): Promise<{ id: string } | { error: string }> {
  if (f.size > MAX_PROOF) return { error: "The picture is larger than 5 MB." };
  const buf = Buffer.from(await f.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: "Please upload a picture (JPG, PNG or WebP)." };
  if (await tooManyLoose()) return { error: "Too many requests. Please try again shortly." };
  const id = `${randomBytes(12).toString("hex")}.${ext}`;
  await mkdir(DIR(), { recursive: true });
  await writeFile(path.join(DIR(), id), buf);
  cleanUp().catch(() => undefined);
  return { id };
}

export async function proofExists(id: string) {
  if (!NAME.test(id)) return false;
  return stat(path.join(DIR(), id)).then(() => true, () => false);
}

export async function readProof(id: string) {
  if (!NAME.test(id)) return null;
  return readFile(path.join(DIR(), id)).catch(() => null);
}

/** Uploads that belong to no order are capped, so nobody can fill the disk. */
async function tooManyLoose() {
  const files = (await readdir(DIR()).catch(() => [] as string[])).length;
  if (files < 300) return false;
  const db = await getDb();
  const used = Number((await db.execute("SELECT COUNT(*) n FROM orders WHERE payment_proof IS NOT NULL")).rows[0].n);
  return files - used > 300;
}

/** A screenshot can prove one order only. */
export async function proofUsed(id: string) {
  return (await (await getDb()).execute({ sql: "SELECT 1 FROM orders WHERE payment_proof = ?", args: [id] })).rows.length > 0;
}

let lastClean = 0;
/** Screenshots uploaded but never attached to an order are deleted after two days. */
async function cleanUp() {
  if (Date.now() - lastClean < 3_600_000) return;
  lastClean = Date.now();
  const files = await readdir(DIR()).catch(() => [] as string[]);
  if (!files.length) return;
  const db = await getDb();
  const used = new Set((await db.execute("SELECT payment_proof FROM orders WHERE payment_proof IS NOT NULL")).rows.map((r) => String(r.payment_proof)));
  for (const f of files) {
    if (!NAME.test(f) || used.has(f)) continue;
    const s = await stat(path.join(DIR(), f)).catch(() => null);
    if (s && Date.now() - s.mtimeMs > 2 * 86_400_000) await unlink(path.join(DIR(), f)).catch(() => undefined);
  }
}

/** Attach a screenshot to an order the customer placed (checkout or later, from the order page). */
export async function attachProof(orderId: number, id: string) {
  const db = await getDb();
  await db.execute({ sql: "UPDATE orders SET payment_proof = ?, payment_status = 'submitted' WHERE id = ? AND payment <> 'cod' AND payment_status <> 'verified'", args: [id, orderId] });
}

/** Admin: payment received (order moves from Pending to Confirmed) or not received. */
export async function setPaymentStatus(orderId: number, status: "verified" | "rejected") {
  const db = await getDb();
  await db.execute({ sql: "UPDATE orders SET payment_status = ? WHERE id = ? AND payment <> 'cod'", args: [status, orderId] });
}
