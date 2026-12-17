import "server-only";
import { S } from "../site-settings";
import { CATEGORIES, CONCERNS } from "../catalog";
import { FAQS, POSTS, TESTIMONIALS } from "../content";
import { getProducts } from "../queries";
import { UI_GROUPS } from "./ui";
import { SEO_PAGES } from "./seo-pages";

/**
 * Every text on the website, with its English key.
 *  - ui:       words in the design (buttons, headings, messages), written in ./ui.ts
 *  - settings: texts typed in Admin → Settings (home sections, WhatsApp messages…)
 *  - category / content: categories, remedies, journal, questions and reviews written in the code
 *  - product:  each product's texts, typed in Admin → Products
 *  - seo:      search titles and descriptions for each page
 * The base value is the English (default) text. Translations are stored per language in the texts table.
 */
export type Source = "ui" | "settings" | "category" | "content" | "product" | "seo";
export type Entry = { key: string; group: string; label: string; base: string; source: Source; editIn?: string };

/** Sources the browser needs (the rest are used on the server only). */
export const CLIENT_SOURCES = new Set<Source>(["ui", "settings", "category"]);

const k = (s: string) => s.replace(/-/g, "_");

export function settingsEntries(): Entry[] {
  const s = S();
  const G = "Settings texts";
  const e = (key: string, label: string, base: string): Entry => ({ key, group: G, label, base, source: "settings", editIn: "/admin/settings" });
  return [
    e("announcement_bar", "Announcement bar", s.content.announcement),
    e("package_banner_label", "Package banner: small line above the name", s.content.packageLabel),
    e("promises", "Promises under the banner (one per line)", s.content.promises),
    e("home_mens_title", "Home: Men's Vitality title", s.content.mensTitle),
    e("home_mens_text", "Home: Men's Vitality text", s.content.mensText),
    e("home_motherhood_title", "Home: Motherhood title", s.content.motherTitle),
    e("home_motherhood_text", "Home: Motherhood text", s.content.motherText),
    e("opening_hours", "Opening hours", s.contact.hours),
    e("address", "Address", s.contact.address),
    e("whatsapp_general", "WhatsApp message: general questions", s.whatsapp.general),
    e("whatsapp_hakeem", "WhatsApp message: hakeem advice", s.whatsapp.hakeem),
    e("whatsapp_floating", "WhatsApp message: round button", s.whatsapp.floating),
    e("whatsapp_mens", "WhatsApp message: Men's Vitality", s.whatsapp.mens),
    e("whatsapp_motherhood", "WhatsApp message: Motherhood", s.whatsapp.motherhood),
    e("whatsapp_order_help", "WhatsApp message: track order help ({order})", s.whatsapp.orderHelp),
    e("whatsapp_review", "WhatsApp message: product review ({product})", s.whatsapp.review),
    e("consult_form_note", "Note above the consultation forms", s.whatsapp.formNote),
  ];
}

export function categoryEntries(): Entry[] {
  return CATEGORIES.flatMap((c) => [
    { key: `category_${k(c.slug)}_name`, group: "Categories", label: `${c.name}: name`, base: c.name, source: "category" as const },
    { key: `category_${k(c.slug)}_blurb`, group: "Categories", label: `${c.name}: short text`, base: c.blurb, source: "category" as const },
  ]);
}

export function contentEntries(): Entry[] {
  const out: Entry[] = [];
  const add = (group: string, key: string, label: string, base: string) => base && out.push({ key, group, label, base, source: "content" });
  for (const c of CONCERNS) {
    const p = `concern_${k(c.slug)}`;
    const G = "Remedies";
    add(G, `${p}_name`, `${c.name}: name`, c.name);
    add(G, `${p}_intro`, `${c.name}: intro`, c.intro);
    add(G, `${p}_understanding`, `${c.name}: Unani view`, c.understanding);
    c.facts.forEach((f, i) => { add(G, `${p}_fact_${i + 1}_title`, `${c.name}: fact ${i + 1} title`, f.title); add(G, `${p}_fact_${i + 1}_text`, `${c.name}: fact ${i + 1}`, f.text); });
    c.routine.forEach((r, i) => { add(G, `${p}_routine_${i + 1}_when`, `${c.name}: routine ${i + 1} time`, r.when); add(G, `${p}_routine_${i + 1}_text`, `${c.name}: routine ${i + 1}`, r.text); });
    c.tips.forEach((f, i) => { add(G, `${p}_tip_${i + 1}_title`, `${c.name}: tip ${i + 1} title`, f.title); add(G, `${p}_tip_${i + 1}_text`, `${c.name}: tip ${i + 1}`, f.text); });
  }
  for (const post of POSTS) {
    const p = `post_${k(post.slug)}`;
    const G = "Journal";
    add(G, `${p}_title`, `${post.title}: title`, post.title);
    add(G, `${p}_excerpt`, `${post.title}: summary`, post.excerpt);
    add(G, `${p}_category`, `${post.title}: category`, post.category);
    add(G, `${p}_read_time`, `${post.title}: reading time`, post.readTime);
    add(G, `${p}_author`, `${post.title}: author`, post.author);
    post.body.forEach((b, i) => {
      if (b.h) add(G, `${p}_block_${i + 1}_heading`, `${post.title}: part ${i + 1} heading`, b.h);
      if (b.p) add(G, `${p}_block_${i + 1}_text`, `${post.title}: part ${i + 1} text`, b.p);
      if (b.quote) add(G, `${p}_block_${i + 1}_quote`, `${post.title}: part ${i + 1} quote`, b.quote);
      if (b.list) add(G, `${p}_block_${i + 1}_list`, `${post.title}: part ${i + 1} list (one per line)`, b.list.join("\n"));
    });
  }
  FAQS.forEach((g) => {
    const p = `faq_${k(g.group.toLowerCase())}`;
    add("Questions", `${p}_group`, `Questions: ${g.group} heading`, g.group);
    g.items.forEach((it, i) => {
      add("Questions", `${p}_${i + 1}_question`, `${g.group}: question ${i + 1}`, it.q);
      add("Questions", `${p}_${i + 1}_answer`, `${g.group}: answer ${i + 1}`, it.a);
    });
  });
  TESTIMONIALS.forEach((r, i) => {
    add("Reviews", `review_${i + 1}_text`, `Review ${i + 1} (${r.name})`, r.text);
    add("Reviews", `review_${i + 1}_city`, `Review ${i + 1}: city`, r.city);
  });
  return out;
}

export const PRODUCT_FIELDS = [
  ["name", "name"],
  ["short", "short text"],
  ["description", "description"],
  ["benefits", "benefits (one per line)"],
  ["how_to_use", "how to use"],
  ["ingredients", "ingredients"],
  ["precautions", "precautions"],
  ["size", "size"],
  ["badge", "badge"],
] as const;

export async function productEntries(): Promise<Entry[]> {
  const products = await getProducts({ includeInactive: true });
  const out: Entry[] = [];
  for (const p of products) {
    const base: Record<string, string> = {
      name: p.name,
      short: p.short,
      description: p.description,
      benefits: p.benefits.join("\n"),
      how_to_use: p.howToUse,
      ingredients: p.ingredients,
      precautions: p.precautions,
      size: p.size,
      badge: p.badge ?? "",
    };
    for (const [f, label] of PRODUCT_FIELDS) {
      if (!base[f]) continue;
      out.push({ key: `product_${k(p.slug)}_${f}`, group: "Products", label: `${p.name}: ${label}`, base: base[f], source: "product", editIn: `/admin/products/${p.id}` });
    }
    p.variants.forEach((v, i) => {
      if (v.size && v.size !== p.size) out.push({ key: `product_${k(p.slug)}_size_${i + 1}`, group: "Products", label: `${p.name}: size option ${i + 1}`, base: v.size, source: "product", editIn: `/admin/products/${p.id}` });
    });
  }
  return out;
}

export function uiEntries(): Entry[] {
  return UI_GROUPS.flatMap((g) => Object.entries(g.texts).map(([key, base]) => ({ key, group: g.label, label: base.length > 70 ? base.slice(0, 67) + "…" : base, base, source: "ui" as const })));
}

export function seoEntries(): Entry[] {
  return SEO_PAGES.flatMap((p) => [
    { key: `seo_${p.id}_title`, group: "Search engines (SEO)", label: `${p.label}: search title`, base: p.title, source: "seo" as const, editIn: "/admin/seo" },
    { key: `seo_${p.id}_description`, group: "Search engines (SEO)", label: `${p.label}: search description`, base: p.description, source: "seo" as const, editIn: "/admin/seo" },
    { key: `seo_${p.id}_keywords`, group: "Search engines (SEO)", label: `${p.label}: keywords`, base: p.keywords, source: "seo" as const, editIn: "/admin/seo" },
  ]);
}

export async function allEntries(): Promise<Entry[]> {
  const list = [...uiEntries(), ...settingsEntries(), ...categoryEntries(), ...contentEntries(), ...(await productEntries()), ...seoEntries()];
  const seen = new Set<string>();
  return list.filter((e) => (seen.has(e.key) ? false : (seen.add(e.key), true)));
}
