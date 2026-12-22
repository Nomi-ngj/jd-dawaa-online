import "server-only";
import { getDb } from "./db";
import { cached, refreshStore, TAG } from "./cache";

/** A real customer review, entered by the shop. Shown as the customer wrote it (not translated). */
export type Review = { id: number; productId: number; product?: string; slug?: string; name: string; city: string; rating: number; text: string; orderNo: string | null; createdAt: string };

const row = (r: Record<string, unknown>): Review => ({
  id: Number(r.id),
  productId: Number(r.product_id),
  product: r.product ? String(r.product) : undefined,
  slug: r.slug ? String(r.slug) : undefined,
  name: String(r.name),
  city: String(r.city ?? ""),
  rating: Number(r.rating),
  text: String(r.text),
  orderNo: r.order_no ? String(r.order_no) : null,
  createdAt: String(r.created_at),
});

async function loadForProduct(productId: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC", args: [productId] });
  return r.rows.map((x) => row(x as Record<string, unknown>));
}
export const getProductReviews = cached(loadForProduct, "reviews:product", [TAG.products]);

async function loadLatest(limit: number) {
  const db = await getDb();
  const r = await db.execute({
    sql: "SELECT r.*, p.name product, p.slug slug FROM reviews r JOIN products p ON p.id = r.product_id WHERE p.active = 1 AND r.rating >= 4 ORDER BY r.created_at DESC, r.id DESC LIMIT ?",
    args: [limit],
  });
  return r.rows.map((x) => row(x as Record<string, unknown>));
}
/** Newest good reviews across the shop, for the home and About pages. */
export const getLatestReviews = cached(loadLatest, "reviews:latest", [TAG.products]);

export async function getAllReviews() {
  const db = await getDb();
  const r = await db.execute("SELECT r.*, p.name product, p.slug slug FROM reviews r JOIN products p ON p.id = r.product_id ORDER BY r.created_at DESC, r.id DESC");
  return r.rows.map((x) => row(x as Record<string, unknown>));
}

/** Keep the product's stars and count equal to its real reviews. */
async function recount(productId: number) {
  const db = await getDb();
  await db.execute({
    sql: `UPDATE products SET reviews = (SELECT COUNT(*) FROM reviews WHERE product_id = ?), rating = COALESCE((SELECT ROUND(AVG(rating), 1) FROM reviews WHERE product_id = ?), 0) WHERE id = ?`,
    args: [productId, productId, productId],
  });
  refreshStore(TAG.products);
}

export async function addReview(input: { productId: number; name: string; city: string; rating: number; text: string; orderNo?: string | null }) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO reviews (product_id, name, city, rating, text, order_no) VALUES (?,?,?,?,?,?)",
    args: [input.productId, input.name, input.city, input.rating, input.text, input.orderNo || null],
  });
  await recount(input.productId);
}

export async function deleteReview(id: number) {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT product_id FROM reviews WHERE id = ?", args: [id] });
  if (!r.rows.length) return;
  await db.execute({ sql: "DELETE FROM reviews WHERE id = ?", args: [id] });
  await recount(Number(r.rows[0].product_id));
}

/** Share of reviews per star, 5 → 1, from the real reviews. */
export function starShares(reviews: Pick<Review, "rating">[]) {
  return [5, 4, 3, 2, 1].map((s) => ({ s, pct: reviews.length ? Math.round((reviews.filter((r) => r.rating === s).length / reviews.length) * 100) : 0 }));
}
