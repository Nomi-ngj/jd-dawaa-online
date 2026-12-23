/** Shared by server and browser: no database access here. */

import { S } from "../site-settings";

export type Dict = Record<string, string>;
export type LangInfo = { code: string; name: string; dir: "ltr" | "rtl" };

/** Fill {name} placeholders. */
export function fill(s: string, vars?: Record<string, string | number>) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export type T = (key: string, vars?: Record<string, string | number>) => string;

/** Values any text may use, always taken from Admin → Appearance & Settings → Store, so a text can't drift from the real setting. */
function shared(): Record<string, string> {
  const { freeDeliveryOver, deliveryFee } = S().store;
  const rs = (n: number) => "Rs. " + Math.round(n).toLocaleString("en-PK");
  return { free_over: rs(freeDeliveryOver), fee: rs(deliveryFee) };
}

export function makeT(dict: Dict, rtl = false): T {
  return (key, vars) => {
    // the payment methods switched on in admin, by their name in this language
    const methods = S().catalog.payments.filter((m) => m.enabled).map((m) => dict[`pay_${m.id}`] || m.name).join(rtl ? "، " : ", ");
    return fill(dict[key] ?? key, { ...shared(), payment_methods: methods, ...vars });
  };
}

/** Paths that are not part of the multi-language store. */
const SKIP = /^\/(api|admin|images|uploads|_next)(\/|$)/;

/** "/shop" → "/ur/shop" for the current language. Leaves outside links, anchors and admin alone. */
export function withLang(href: string, lang: string) {
  if (!href.startsWith("/") || href.startsWith("//") || SKIP.test(href)) return href;
  const first = href.split(/[/?#]/)[1];
  if (first === lang) return href;
  return href === "/" ? `/${lang}` : `/${lang}${href}`;
}

/** "/ur/shop/oils" → "/shop/oils" (the path without its language). */
export function stripLang(pathname: string, langs: string[]) {
  const seg = pathname.split("/")[1];
  if (seg && langs.includes(seg)) return pathname.slice(seg.length + 1) || "/";
  return pathname;
}

/** Turn English text into a key: "The complete package" → "the_complete_package". */
export function toKey(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
}

/** Key for a city name, e.g. "Rahim Yar Khan" → city_rahim_yar_khan. The city itself is saved in English. */
export const cityKey = (city: string) => `city_${city.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
