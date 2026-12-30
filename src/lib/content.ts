import "server-only";
import { getDb } from "./db";
import { cached, refreshStore, TAG } from "./cache";
import type { Concern, FaqGroup, Post } from "./seed-content";

export type { Concern, FaqGroup, Post } from "./seed-content";

/*
 * Articles, remedies and the questions page. Stored in the database (table `content`) and edited in
 * Admin → Articles / Remedies / Questions. Texts are English; other languages come from Admin → Translations.
 */

type Kind = "post" | "concern" | "faqs";
export type Item<T> = { slug: string; sort: number; visible: boolean; data: T };

async function load<T>(kind: Kind, includeHidden: boolean): Promise<Item<T>[]> {
  const db = await getDb();
  const r = await db.execute({ sql: `SELECT slug, sort, visible, data FROM content WHERE kind = ?${includeHidden ? "" : " AND visible = 1"} ORDER BY sort, slug`, args: [kind] });
  return r.rows.map((x) => ({ slug: String(x.slug), sort: Number(x.sort), visible: Number(x.visible) === 1, data: JSON.parse(String(x.data)) as T }));
}

const visiblePosts = cached(async () => (await load<Post>("post", false)).map((x) => x.data), "content:posts", [TAG.content]);
const visibleConcerns = cached(async () => (await load<Concern>("concern", false)).map((x) => x.data), "content:concerns", [TAG.content]);
const faqs = cached(async () => (await load<FaqGroup[]>("faqs", true))[0]?.data ?? [], "content:faqs", [TAG.content]);

/** Published articles, newest first by date. */
export async function getPosts(): Promise<Post[]> {
  return [...(await visiblePosts())].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
export async function getPost(slug: string) {
  return (await visiblePosts()).find((p) => p.slug === slug);
}
/** Published remedies, in the order set in admin. */
export const getConcerns = (): Promise<Concern[]> => visibleConcerns();
export async function getConcern(slug: string) {
  return (await visibleConcerns()).find((c) => c.slug === slug);
}
/** Remedy names for the consultation form (English values; the form shows them translated). */
/** For the hakeem form: `name` is saved, `label` is what the visitor reads (these texts are not sent to the browser's own dictionary). */
export async function concernChoices(t: (key: string) => string) {
  return (await getConcerns()).map((c) => {
    const key = `concern_${c.slug.replace(/-/g, "_")}_name`;
    const label = t(key);
    return { slug: c.slug, name: c.name, label: label === key ? c.name : label };
  });
}
export const getFaqs = (): Promise<FaqGroup[]> => faqs();

/* ---------- admin ---------- */

export const adminList = <T,>(kind: Kind) => load<T>(kind, true);

export async function saveItem(kind: Kind, slug: string, data: unknown, visible: boolean, sort: number, oldSlug?: string) {
  const db = await getDb();
  if (oldSlug && oldSlug !== slug) await db.execute({ sql: "DELETE FROM content WHERE kind = ? AND slug = ?", args: [kind, oldSlug] });
  await db.execute({
    sql: "INSERT INTO content (kind, slug, sort, visible, data, updated_at) VALUES (?,?,?,?,?, datetime('now')) ON CONFLICT(kind, slug) DO UPDATE SET sort = excluded.sort, visible = excluded.visible, data = excluded.data, updated_at = excluded.updated_at",
    args: [kind, slug, sort, visible ? 1 : 0, JSON.stringify(data)],
  });
  refreshStore(TAG.content, TAG.texts);
}

export async function deleteItem(kind: Kind, slug: string) {
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM content WHERE kind = ? AND slug = ?", args: [kind, slug] });
  refreshStore(TAG.content, TAG.texts);
}

export async function slugTaken(kind: Kind, slug: string) {
  const db = await getDb();
  return (await db.execute({ sql: "SELECT 1 FROM content WHERE kind = ? AND slug = ?", args: [kind, slug] })).rows.length > 0;
}
