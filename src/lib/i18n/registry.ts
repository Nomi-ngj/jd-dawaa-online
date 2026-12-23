import "server-only";
import { S } from "../site-settings";
import { allCategories } from "../catalog";
import { getSettings } from "../settings";
import { adminList, type Concern, type FaqGroup, type Post } from "../content";
import { faqGroupKey, faqItemId } from "./localize";
import { getProducts } from "../queries";
import { UI_GROUPS } from "./ui";
import { cityKey } from "./core";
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
    e("brand_name", "Shop name (page titles, Google, emails)", s.brand.name),
    e("brand_short", "Shop name in the logo", s.brand.short),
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

/** Lists from Admin → Settings → Catalog: health concerns, cities and payment methods. */
export function catalogEntries(): Entry[] {
  const c = S().catalog;
  const e = (group: string, key: string, label: string, base: string): Entry => ({ key, group, label, base, source: "settings", editIn: "/admin/settings" });
  return [
    ...c.tags.map((x) => e("Health concerns (shop filter)", `tag_${k(x.tag)}`, x.label, x.label)),
    ...c.payments.flatMap((m) => [e("Payment methods", `pay_${m.id}`, `${m.name}: name`, m.name), e("Payment methods", `pay_${m.id}_note`, `${m.name}: note`, m.note)]),
    ...c.cities.map((city) => e("Cities", cityKey(city), city, city)),
    e("Cities", "city_other", "Other", "Other"),
  ];
}

export function categoryEntries(): Entry[] {
  return allCategories().flatMap((c) => [
    { key: `category_${k(c.slug)}_name`, group: "Categories", label: `${c.name}: name`, base: c.name, source: "category" as const },
    { key: `category_${k(c.slug)}_blurb`, group: "Categories", label: `${c.name}: short text`, base: c.blurb, source: "category" as const },
  ]);
}

/** Remedies, articles and questions from the database (hidden ones too, so they can be translated before they go live). */
export async function contentEntries(): Promise<Entry[]> {
  const out: Entry[] = [];
  const concerns = (await adminList<Concern>("concern")).map((x) => x.data);
  const posts = (await adminList<Post>("post")).map((x) => x.data);
  const faqs = (await adminList<FaqGroup[]>("faqs"))[0]?.data ?? [];
  const adder = (group: string, editIn: string) => (key: string, label: string, base: string | undefined) => {
    if (base) out.push({ key, group, label, base, source: "content", editIn });
  };
  for (const c of concerns) {
    const p = `concern_${k(c.slug)}`;
    const add = adder("Remedies", `/admin/remedies/${c.slug}`);
    add(`${p}_name`, `${c.name}: name`, c.name);
    add(`${p}_intro`, `${c.name}: intro`, c.intro);
    add(`${p}_understanding`, `${c.name}: Unani view`, c.understanding);
    c.facts.forEach((f, i) => { add(`${p}_fact_${i + 1}_title`, `${c.name}: fact ${i + 1} title`, f.title); add(`${p}_fact_${i + 1}_text`, `${c.name}: fact ${i + 1}`, f.text); });
    c.routine.forEach((r, i) => { add(`${p}_routine_${i + 1}_when`, `${c.name}: routine ${i + 1} time`, r.when); add(`${p}_routine_${i + 1}_text`, `${c.name}: routine ${i + 1}`, r.text); });
    c.tips.forEach((f, i) => { add(`${p}_tip_${i + 1}_title`, `${c.name}: tip ${i + 1} title`, f.title); add(`${p}_tip_${i + 1}_text`, `${c.name}: tip ${i + 1}`, f.text); });
  }
  for (const post of posts) {
    const p = `post_${k(post.slug)}`;
    const add = adder("Journal", `/admin/articles/${post.slug}`);
    add(`${p}_title`, `${post.title}: title`, post.title);
    add(`${p}_excerpt`, `${post.title}: summary`, post.excerpt);
    add(`${p}_category`, `${post.title}: category`, post.category);
    add(`${p}_read_time`, `${post.title}: reading time`, post.readTime);
    add(`${p}_author`, `${post.title}: author`, post.author);
    post.body.forEach((b, i) => {
      add(`${p}_block_${i + 1}_heading`, `${post.title}: part ${i + 1} heading`, b.h);
      add(`${p}_block_${i + 1}_text`, `${post.title}: part ${i + 1} text`, b.p);
      add(`${p}_block_${i + 1}_quote`, `${post.title}: part ${i + 1} quote`, b.quote);
      add(`${p}_block_${i + 1}_list`, `${post.title}: part ${i + 1} list (one per line)`, b.list?.join("\n"));
    });
  }
  const addQ = adder("Questions", "/admin/questions");
  for (const g of faqs) {
    const p = faqGroupKey(g);
    addQ(`${p}_group`, `Questions: ${g.group} heading`, g.group);
    g.items.forEach((it, i) => {
      const id = faqItemId(it, i);
      addQ(`${p}_${id}_question`, `${g.group}: question ${i + 1}`, it.q);
      addQ(`${p}_${id}_answer`, `${g.group}: answer ${i + 1}`, it.a);
    });
  }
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
  await getSettings();
  const list = [...uiEntries(), ...settingsEntries(), ...catalogEntries(), ...categoryEntries(), ...(await contentEntries()), ...(await productEntries()), ...seoEntries()];
  const seen = new Set<string>();
  return list.filter((e) => (seen.has(e.key) ? false : (seen.add(e.key), true)));
}
