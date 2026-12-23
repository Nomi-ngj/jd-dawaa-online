import type { Category } from "../catalog";
import type { Concern, FaqGroup, Post } from "../seed-content";
import type { Product } from "../types";
import type { T } from "./core";

/* Turn the English content into the visitor's language. Keys match ./registry.ts. */
const k = (s: string) => s.replace(/-/g, "_");
/** t(key), or the English value when the key doesn't exist (e.g. a product added after the last translation). */
const tr = (t: T, key: string, base: string) => {
  const v = t(key);
  return v === key ? t(base) : v; // t() also fills {free_over} and {fee} in the English text
};
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

export function localProduct<P extends Pick<Product, "slug" | "name" | "short" | "size" | "badge"> & Partial<Product>>(p: P, t: T): P {
  const b = `product_${k(p.slug)}`;
  const out = { ...p, name: tr(t, `${b}_name`, p.name), short: tr(t, `${b}_short`, p.short), size: tr(t, `${b}_size`, p.size), badge: p.badge ? tr(t, `${b}_badge`, p.badge) : p.badge };
  if (p.description !== undefined) out.description = tr(t, `${b}_description`, p.description);
  if (p.benefits !== undefined) out.benefits = lines(tr(t, `${b}_benefits`, p.benefits.join("\n")));
  if (p.howToUse !== undefined) out.howToUse = tr(t, `${b}_how_to_use`, p.howToUse);
  if (p.ingredients !== undefined) out.ingredients = tr(t, `${b}_ingredients`, p.ingredients);
  if (p.precautions !== undefined) out.precautions = tr(t, `${b}_precautions`, p.precautions);
  if (p.variants !== undefined) out.variants = p.variants.map((v, i) => ({ ...v, size: v.size === p.size ? out.size : tr(t, `${b}_size_${i + 1}`, v.size) }));
  return out;
}

export function localCategory(c: Category, t: T): Category {
  return { ...c, name: tr(t, `category_${k(c.slug)}_name`, c.name), blurb: tr(t, `category_${k(c.slug)}_blurb`, c.blurb) };
}

export function localConcern(c: Concern, t: T): Concern {
  const p = `concern_${k(c.slug)}`;
  return {
    ...c,
    name: tr(t, `${p}_name`, c.name),
    intro: tr(t, `${p}_intro`, c.intro),
    understanding: tr(t, `${p}_understanding`, c.understanding),
    facts: c.facts.map((f, i) => ({ title: tr(t, `${p}_fact_${i + 1}_title`, f.title), text: tr(t, `${p}_fact_${i + 1}_text`, f.text) })),
    routine: c.routine.map((r, i) => ({ when: tr(t, `${p}_routine_${i + 1}_when`, r.when), text: tr(t, `${p}_routine_${i + 1}_text`, r.text) })),
    tips: c.tips.map((f, i) => ({ title: tr(t, `${p}_tip_${i + 1}_title`, f.title), text: tr(t, `${p}_tip_${i + 1}_text`, f.text) })),
  };
}

export function localPost(post: Post, t: T): Post {
  const p = `post_${k(post.slug)}`;
  return {
    ...post,
    title: tr(t, `${p}_title`, post.title),
    excerpt: tr(t, `${p}_excerpt`, post.excerpt),
    category: tr(t, `${p}_category`, post.category),
    readTime: tr(t, `${p}_read_time`, post.readTime),
    author: tr(t, `${p}_author`, post.author),
    body: post.body.map((b, i) => ({
      h: b.h ? tr(t, `${p}_block_${i + 1}_heading`, b.h) : undefined,
      p: b.p ? tr(t, `${p}_block_${i + 1}_text`, b.p) : undefined,
      quote: b.quote ? tr(t, `${p}_block_${i + 1}_quote`, b.quote) : undefined,
      list: b.list ? lines(tr(t, `${p}_block_${i + 1}_list`, b.list.join("\n"))) : undefined,
    })),
  };
}

export const faqGroupKey = (g: FaqGroup) => `faq_${k(g.id || g.group.toLowerCase())}`;
export const faqItemId = (it: FaqGroup["items"][number], i: number) => it.id || String(i + 1);

export function localFaqs(faqs: FaqGroup[], t: T) {
  return faqs.map((g) => {
    const p = faqGroupKey(g);
    return { group: tr(t, `${p}_group`, g.group), items: g.items.map((it, i) => ({ q: tr(t, `${p}_${faqItemId(it, i)}_question`, it.q), a: tr(t, `${p}_${faqItemId(it, i)}_answer`, it.a) })) };
  });
}

