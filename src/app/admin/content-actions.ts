"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { deleteItem, saveItem, slugTaken, type Concern, type FaqGroup, type Post } from "@/lib/content";

async function requireAdmin() {
  if (!(await verifySession((await cookies()).get(SESSION_COOKIE)?.value))) redirect("/admin/login");
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const img = (v: unknown) => {
  const x = str(v, 300);
  return /^(\/(images|uploads)\/[\w./-]+|https:\/\/\S+)$/.test(x) ? x : "";
};
const legacyGroupId = (group: string) => group.toLowerCase().replace(/-/g, "_");
type Result = { error: string } | { ok: true; slug: string };

/** Admin → Articles. `json` is the whole article from the editor. */
export async function saveArticle(json: string, oldSlug: string): Promise<Result> {
  await requireAdmin();
  let x: Partial<Post> & { visible?: boolean };
  try {
    x = JSON.parse(json);
  } catch {
    return { error: "Couldn't read the article" };
  }
  const post: Post = {
    slug: str(x.slug, 80).toLowerCase(),
    title: str(x.title, 160),
    excerpt: str(x.excerpt, 400),
    category: str(x.category, 40),
    image: img(x.image),
    readTime: str(x.readTime, 30),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(x.date)) ? String(x.date) : new Date().toISOString().slice(0, 10),
    author: str(x.author, 60),
    products: (Array.isArray(x.products) ? x.products : []).map((p) => str(p, 80)).filter(Boolean).slice(0, 6),
    body: (Array.isArray(x.body) ? x.body : [])
      .map((b) => (b.h ? { h: str(b.h, 200) } : b.quote ? { quote: str(b.quote, 600) } : b.list ? { list: b.list.map((l) => str(l, 300)).filter(Boolean) } : { p: str(b.p, 5000) }))
      .filter((b) => (b.list ? b.list.length : Object.values(b)[0])),
  };
  if (!post.title) return { error: "Write a title" };
  if (!SLUG.test(post.slug)) return { error: "The web address may use only small letters, numbers and dashes" };
  if (!post.image) return { error: "Choose a picture" };
  if (!post.body.length) return { error: "Write at least one paragraph" };
  if (post.slug !== oldSlug && (await slugTaken("post", post.slug))) return { error: "Another article already uses this web address" };
  await saveItem("post", post.slug, post, x.visible !== false, 0, oldSlug || undefined);
  return { ok: true, slug: post.slug };
}

/** Admin → Remedies. */
export async function saveRemedy(json: string, oldSlug: string): Promise<Result> {
  await requireAdmin();
  let x: Partial<Concern> & { visible?: boolean; sort?: number };
  try {
    x = JSON.parse(json);
  } catch {
    return { error: "Couldn't read the remedy" };
  }
  const pairs = <A extends string, B extends string>(list: unknown, a: A, b: B) =>
    (Array.isArray(list) ? list : []).map((v) => ({ [a]: str(v?.[a], 120), [b]: str(v?.[b], 600) }) as Record<A | B, string>).filter((v) => v[a] || v[b]).slice(0, 8);
  const c: Concern = {
    slug: str(x.slug, 80).toLowerCase(),
    tag: str(x.tag, 40),
    name: str(x.name, 80),
    icon: str(x.icon, 30) || "leaf",
    intro: str(x.intro, 1000),
    understanding: str(x.understanding, 2000),
    facts: pairs(x.facts, "title", "text"),
    routine: pairs(x.routine, "when", "text"),
    tips: pairs(x.tips, "title", "text"),
    image: img(x.image),
  };
  if (!c.name) return { error: "Write a name" };
  if (!SLUG.test(c.slug)) return { error: "The web address may use only small letters, numbers and dashes" };
  if (!c.image) return { error: "Choose a picture" };
  if (!c.intro) return { error: "Write the introduction" };
  if (c.slug !== oldSlug && (await slugTaken("concern", c.slug))) return { error: "Another remedy already uses this web address" };
  await saveItem("concern", c.slug, c, x.visible !== false, Math.max(0, Math.floor(Number(x.sort) || 0)), oldSlug || undefined);
  return { ok: true, slug: c.slug };
}

/** Admin → Questions: the whole questions page at once. */
export async function saveQuestions(json: string): Promise<{ error: string } | { ok: true }> {
  await requireAdmin();
  let groups: FaqGroup[];
  try {
    groups = JSON.parse(json);
  } catch {
    return { error: "Couldn't read the questions" };
  }
  const id = () => Math.random().toString(36).slice(2, 8);
  const clean: FaqGroup[] = (Array.isArray(groups) ? groups : [])
    .map((g) => ({
      // questions saved before ids existed keep the key their translations already use
      id: str(g.id, 40) || legacyGroupId(str(g.group, 60)) || id(),
      group: str(g.group, 60),
      items: (Array.isArray(g.items) ? g.items : []).map((it, i) => ({ id: str(it.id, 20) || String(i + 1), q: str(it.q, 300), a: str(it.a, 2000) })).filter((it) => it.q && it.a),
    }))
    .filter((g) => g.group && g.items.length);
  if (!clean.length) return { error: "Keep at least one group with a question and answer" };
  await saveItem("faqs", "all", clean, true, 0);
  return { ok: true };
}

export async function deleteContent(form: FormData) {
  await requireAdmin();
  const kind = String(form.get("kind"));
  if (kind !== "post" && kind !== "concern") return;
  await deleteItem(kind, String(form.get("slug")));
  redirect(kind === "post" ? "/admin/articles?note=Article%20deleted." : "/admin/remedies?note=Remedy%20deleted.");
}
