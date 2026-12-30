import { DEFAULT_SETTINGS, S, type CategorySetting, type PageImage } from "./site-settings";

export { S };

export function waLink(text: string) {
  return `https://wa.me/${S().contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** Shown in the shop but not for sale yet: marked "Coming soon" in admin, or it has no price. */
export const comingSoon = (p: { price: number; soon?: boolean }) => Boolean(p.soon) || p.price <= 0;

type WaKey = "general" | "hakeem" | "floating" | "mens" | "motherhood" | "stage" | "orderHelp" | "review";
/** WhatsApp link with the message set in Admin → Settings → WhatsApp. {stage}, {order}, {product} are filled in. */
export function waMsg(key: WaKey, vars: Record<string, string> = {}) {
  const text = (S().whatsapp[key] || "").replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? "");
  return waLink(text);
}

export function formatPrice(n: number) {
  return "Rs. " + Math.round(n).toLocaleString("en-PK");
}

/** Delivery charge: free above the limit, else the city's own charge (Admin → Catalog → Cities), else the standard charge. */
export function deliveryFor(subtotal: number, city?: string) {
  const { freeDeliveryOver, deliveryFee, cityFees } = S().store;
  if (subtotal >= freeDeliveryOver || subtotal === 0) return 0;
  const own = city ? cityFees?.[city] : undefined;
  return typeof own === "number" ? own : deliveryFee;
}

/** False while the charge still depends on a city the visitor hasn't chosen (some cities have their own charge). */
export function deliveryKnown(subtotal: number, city?: string) {
  const { freeDeliveryOver, cityFees } = S().store;
  return Boolean(city) || subtotal >= freeDeliveryOver || subtotal === 0 || !Object.keys(cityFees ?? {}).length;
}

export type Category = CategorySetting;

/* Lists come from Admin → Appearance & Settings → Catalog (site settings), so they work on the server and in the browser. */
/** Categories shown in the shop (hidden ones are left out). */
export const categories = (): Category[] => S().catalog.categories.filter((c) => !c.hidden);
/** Every category, hidden ones too (admin). */
export const allCategories = (): Category[] => S().catalog.categories;
export const concernTags = () => S().catalog.tags;
export const cities = () => [...S().catalog.cities, "Other"];
/** Payment methods customers can choose. */
export const paymentMethods = () => S().catalog.payments.filter((m) => m.enabled);
export const paymentName = (id: string) => S().catalog.payments.find((m) => m.id === id)?.name ?? id;
export const pageImage = (k: PageImage) => S().pages.images[k] || DEFAULT_SETTINGS.pages.images[k];

/** Categories that have their own landing page instead of the generic shop page */
const SPECIAL_PAGES: Record<string, string> = { "mens-vitality": "/mens-vitality", motherhood: "/motherhood" };
export function categoryHref(slug: string) {
  return SPECIAL_PAGES[slug] ?? `/shop/${slug}`;
}

export function categoryBySlug(slug: string) {
  return categories().find((c) => c.slug === slug);
}


/* ---------------- Loyalty points (rules come from Admin → Settings) ---------------- */

export function pointsFor(amount: number) {
  const l = S().loyalty;
  return l.enabled ? Math.floor(Math.max(0, amount) * l.pointsPerRupee) : 0;
}
export function pointsValue(points: number) {
  return Math.floor(points * S().loyalty.pointValue);
}
/** most points a customer can use on this subtotal */
export function maxRedeemable(balance: number, subtotal: number) {
  const l = S().loyalty;
  if (!l.enabled || l.pointValue <= 0) return 0;
  const capByOrder = Math.floor((subtotal * l.maxShare) / l.pointValue);
  const usable = Math.min(balance, capByOrder);
  return usable >= l.minRedeem ? usable : 0;
}
