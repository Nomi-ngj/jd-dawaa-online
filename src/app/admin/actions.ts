"use server";

import { passwordProof, readProof, spendCode, twoStepOn } from "@/lib/two-step";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { saveImage } from "@/lib/uploads";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, checkCredentials, createSession, revokeSession, sessionCookie, requireAdmin } from "@/lib/auth";
import { headers } from "next/headers";
import { clientIp, hit } from "@/lib/ratelimit";
import { mayTry, rememberDevice, wrongPassword } from "@/lib/known-device";
import { getSettings } from "@/lib/settings";
import { deleteProduct, paymentUsed, saveProduct, setConsultationStatus, updateOrder, type ProductInput } from "@/lib/queries";
import { ORDER_STATUSES, type OrderStatus, type Variant } from "@/lib/types";

export async function loginAction(_: unknown, form: FormData): Promise<{ error?: string; proof?: string }> {
  const email = String(form.get("email") ?? "").slice(0, 200);
  const password = String(form.get("password") ?? "").slice(0, 200);
  const who = email.trim().toLowerCase();
  if (!hit(`admin-ip:${clientIp(await headers())}`, 1, 30, 15 * 60_000) || !(await mayTry("admin", who))) return { error: "Too many attempts. Please wait 15 minutes." };
  if (!(await checkCredentials(email, password))) {
    await wrongPassword("admin", who);
    await new Promise((r) => setTimeout(r, 400)); // slows down guessing
    return { error: "Incorrect email or password." };
  }
  if (await twoStepOn()) return { proof: await passwordProof(who) }; // not signed in yet: the form now asks for the code
  return finishLogin(who, form);
}

/** Second step, only when an authenticator app is set up. */
export async function loginCodeAction(_: unknown, form: FormData): Promise<{ error?: string; restart?: boolean }> {
  if (!hit(`admin-ip:${clientIp(await headers())}`, 1, 30, 15 * 60_000)) return { error: "Too many attempts. Please wait 15 minutes." };
  const who = await readProof(String(form.get("proof") ?? "").slice(0, 1000));
  if (!who) return { error: "That took too long. Please sign in again.", restart: true };
  const r = await spendCode(String(form.get("code") ?? "").slice(0, 40));
  if (!r.ok) return { error: r.error };
  return finishLogin(who, form);
}

async function finishLogin(who: string, form: FormData): Promise<never> {
  await rememberDevice("admin", who);
  (await cookies()).set(sessionCookie(await createSession(who)));
  const next = String(form.get("next") ?? "/admin");
  redirect(/^\/admin(\/[\w./-]*)?$/.test(next) ? next : "/admin");
}

export async function logoutAction() {
  const jar = await cookies();
  await revokeSession(jar.get(SESSION_COOKIE)?.value); // a copied cookie stops working too
  jar.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function updateOrderAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = String(form.get("status")) as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) return;
  await updateOrder(id, { status, courier: String(form.get("courier") ?? "") || null, trackingNo: String(form.get("trackingNo") ?? "") || null });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
}

/** Payment screenshot checked: received (a pending order becomes confirmed) or not received. */
export async function paymentCheckAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const result = String(form.get("result"));
  if (result !== "verified" && result !== "rejected") return;
  const { getOrderById } = await import("@/lib/queries");
  const { setPaymentStatus } = await import("@/lib/payment-proof");
  const o = await getOrderById(id);
  if (!o || o.payment === "cod") return;
  await setPaymentStatus(id, result);
  if (result === "verified" && o.status === "Pending") await updateOrder(id, { status: "Confirmed", courier: o.courier, trackingNo: o.trackingNo });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
}

export async function quickStatusAction(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  const status = String(form.get("status")) as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) return;
  const { getOrderById } = await import("@/lib/queries");
  const o = await getOrderById(id);
  if (!o) return;
  await updateOrder(id, { status, courier: o.courier, trackingNo: o.trackingNo });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function consultationStatusAction(form: FormData) {
  await requireAdmin();
  await setConsultationStatus(Number(form.get("id")), String(form.get("status")));
  revalidatePath("/admin/consultations");
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 70);
}

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

export async function saveProductAction(_: unknown, form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id") || 0) || undefined;
  const name = String(form.get("name") ?? "").trim();
  if (!name) return { error: "Name is required" };
  const price = Number(form.get("price"));
  const soon = form.get("soon") === "on";
  if (!Number.isFinite(price) || price < 0) return { error: "Enter a valid price" };
  if (!price && !soon) return { error: "Enter the price first, or tick “Coming soon”" };

  // uploads
  const images = lines(form.get("images"));
  const files = form.getAll("upload").filter((f): f is File => f instanceof File && f.size > 0);
  for (const f of files) {
    const r = await saveImage(f, slugify(name));
    if ("error" in r) return { error: r.error };
    images.push(r.path);
  }
  if (!images.length) return { error: "Add at least one image (upload or path)" };

  const variants: Variant[] = lines(form.get("variants"))
    .map((l) => {
      const [size, p, old] = l.split("|").map((x) => x.trim());
      return { size, price: Number(p), oldPrice: old ? Number(old) : null };
    })
    .filter((v) => v.size && Number.isFinite(v.price) && v.price > 0);

  const oldPriceRaw = String(form.get("oldPrice") ?? "").trim();
  const input: ProductInput = {
    slug: slugify(String(form.get("slug") || name)),
    name,
    urduName: String(form.get("urduName") ?? "").trim(),
    category: String(form.get("category") ?? "herbal-oils"),
    concerns: form.getAll("concerns").map(String),
    size: String(form.get("size") ?? "").trim(),
    price,
    oldPrice: oldPriceRaw ? Number(oldPriceRaw) : null,
    variants,
    short: String(form.get("short") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    benefits: lines(form.get("benefits")),
    howToUse: String(form.get("howToUse") ?? "").trim(),
    ingredients: String(form.get("ingredients") ?? "").trim(),
    precautions: String(form.get("precautions") ?? "").trim(),
    images,
    badge: String(form.get("badge") ?? "").trim() || null,
    rating: 0, // not saved: comes from Admin → Reviews
    reviews: 0,
    stock: Math.max(0, Number(form.get("stock") || 0)),
    featured: form.get("featured") === "on",
    active: form.get("active") === "on",
    soon,
  };
  try {
    await saveProduct(input, id);
  } catch (e) {
    const msg = (e as Error).message;
    return { error: msg.includes("UNIQUE") ? "Another product already uses this URL slug" : msg };
  }
  revalidatePath("/", "layout");
  return { ok: true }; // the form then opens the product list
}

export async function deleteProductAction(form: FormData) {
  await requireAdmin();
  await deleteProduct(Number(form.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProductAction(id: number, field: "featured" | "active" | "soon", value: boolean): Promise<{ value: boolean; needsPrice?: boolean }> {
  await requireAdmin();
  if (!["featured", "active", "soon"].includes(field)) throw new Error("Unknown switch");
  const { getProductById } = await import("@/lib/queries");
  const p = await getProductById(Number(id));
  if (!p) throw new Error("Product not found");
  if (field === "soon" && !value && p.price <= 0) return { value: true, needsPrice: true };
  const { id: _id, createdAt: _c, ...rest } = p;
  void _id;
  void _c;
  await saveProduct({ ...rest, [field]: Boolean(value) }, p.id);
  revalidatePath("/admin/products");
  return { value: Boolean(value) };
}

export async function adjustPointsAction(form: FormData) {
  await requireAdmin();
  const { addLedger } = await import("@/lib/customer");
  const customerId = Number(form.get("customerId"));
  const points = Math.trunc(Number(form.get("points")));
  if (!customerId || !points) return;
  await addLedger({ customerId, points, type: "adjust", status: "available", note: String(form.get("note") || "Adjusted by admin").slice(0, 120) });
  revalidatePath("/admin/customers");
}

export async function saveSettingsAction(json: string) {
  await requireAdmin();
  const { mergeSettings, DEFAULT_SETTINGS, MENS_THEMES } = await import("@/lib/site-settings");
  const { saveSettings } = await import("@/lib/settings");
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { error: "Invalid settings" };
  }
  const s = mergeSettings(parsed as never);
  const hex = /^#[0-9a-fA-F]{6}$/;
  for (const k of ["bg", "surface", "ink", "primary", "action", "accent"] as const) {
    if (!hex.test(s.theme[k])) return { error: `Light colour "${k}" must look like #1A2B3C` };
    if (!hex.test(s.theme.dark[k])) return { error: `Dark colour "${k}" must look like #1A2B3C` };
  }
  if (!["light", "dark", "system"].includes(s.theme.defaultMode)) s.theme.defaultMode = "light";
  s.theme.allowToggle = Boolean(s.theme.allowToggle);
  s.theme.allowPalettes = s.theme.allowPalettes !== false;
  const num = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, Number(v) || 0));
  s.store.freeDeliveryOver = num(s.store.freeDeliveryOver, 0, 1_000_000);
  s.store.deliveryFee = num(s.store.deliveryFee, 0, 100_000);
  s.loyalty.pointsPerRupee = num(s.loyalty.pointsPerRupee, 0, 100);
  s.loyalty.pointValue = num(s.loyalty.pointValue, 0, 100);
  s.loyalty.minRedeem = num(s.loyalty.minRedeem, 0, 10_000_000);
  s.loyalty.maxShare = num(s.loyalty.maxShare, 0, 1);
  const { toWhatsApp } = await import("@/lib/site-settings");
  s.contact.phoneDisplay = String(s.contact.phoneDisplay || "").trim();
  if (!s.contact.phoneDisplay) return { error: "Please enter the contact number" };
  s.contact.whatsapp = toWhatsApp(s.contact.phoneDisplay);
  s.whatsapp.showFloating = s.whatsapp.showFloating !== false;
  s.whatsapp.showMens = s.whatsapp.showMens !== false;
  s.whatsapp.showMotherhood = s.whatsapp.showMotherhood !== false;

  s.brand = { name: String(s.brand.name ?? "").trim().slice(0, 60), short: String(s.brand.short ?? "").trim().slice(0, 40), initials: String(s.brand.initials ?? "").trim().slice(0, 3) };
  if (!s.brand.name || !s.brand.short || !s.brand.initials) return { error: "Fill in the shop name, the logo name and the logo letters" };

  // catalog lists
  const slugRe = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const img = (v: unknown) => {
    const x = String(v ?? "").trim();
    return /^(\/(images|uploads)\/[\w./-]+|https:\/\/\S+)$/.test(x) ? x : "";
  };
  const cats = (Array.isArray(s.catalog.categories) ? s.catalog.categories : []).map((c) => ({
    slug: String(c.slug ?? "").trim().toLowerCase(),
    name: String(c.name ?? "").trim().slice(0, 60),
    blurb: String(c.blurb ?? "").trim().slice(0, 300),
    image: img(c.image),
    ...(c.dark ? { dark: true } : {}),
    ...(c.hidden ? { hidden: true } : {}),
  }));
  for (const c of cats) {
    if (!slugRe.test(c.slug)) return { error: `Category address "${c.slug}" may use only small letters, numbers and dashes` };
    if (!c.name) return { error: "Every category needs a name" };
    if (!c.image) return { error: `Category "${c.name}" needs a picture (/images/… or /uploads/…)` };
  }
  if (new Set(cats.map((c) => c.slug)).size !== cats.length) return { error: "Two categories have the same address" };
  if (!cats.length) return { error: "Keep at least one category" };
  s.catalog.categories = cats;
  const tags = (Array.isArray(s.catalog.tags) ? s.catalog.tags : []).map((x) => ({ tag: String(x.tag ?? "").trim().toLowerCase(), label: String(x.label ?? "").trim().slice(0, 40) })).filter((x) => x.tag && x.label);
  for (const x of tags) if (!/^[a-z0-9-]+$/.test(x.tag)) return { error: `Health concern id "${x.tag}" may use only small letters, numbers and dashes` };
  s.catalog.tags = tags;
  s.catalog.cities = [...new Set((Array.isArray(s.catalog.cities) ? s.catalog.cities : []).map((c) => String(c).trim().slice(0, 40)).filter((c) => c && c.toLowerCase() !== "other"))];
  if (!s.catalog.cities.length) return { error: "Add at least one city" };
  // delivery charge per city: only for cities in the list, whole rupees
  const fees: Record<string, number> = {};
  for (const [city, fee] of Object.entries(s.store.cityFees ?? {})) {
    if (s.catalog.cities.includes(city) && Number.isFinite(Number(fee))) fees[city] = num(fee, 0, 100_000);
  }
  s.store.cityFees = fees;
  // the built-in methods always stay in the list; added ones need a name
  const sent = s.catalog.payments.filter((m, i, all) => /^[a-z0-9-]{2,30}$/.test(m.id) && all.findIndex((x) => x.id === m.id) === i).slice(0, 15);
  for (const d of DEFAULT_SETTINGS.catalog.payments) if (!sent.some((m) => m.id === d.id)) sent.push(d);
  if (sent.some((m) => !String(m.name ?? "").trim())) return { error: "Give every payment method a name, or remove it" };
  const gone = (await getSettings()).catalog.payments.filter((m) => !sent.some((x) => x.id === m.id));
  for (const m of gone) if (await paymentUsed(m.id)) return { error: `${m.name} has orders, so it can't be removed. Turn it off instead.` };
  s.catalog.payments = sent.map((m) => {
    const id = m.id;
    const base = { id, name: String(m.name || id).trim().slice(0, 40), note: String(m.note ?? "").trim().slice(0, 120), enabled: m.enabled !== false, ...(m.popular ? { popular: true } : {}) };
    if (id === "cod") return base;
    // where customers send the money: shown at checkout and on the order page
    const account = String(m.account ?? "").replace(/[^\dA-Za-z +-]/g, "").trim().slice(0, 40);
    return { ...base, title: String(m.title ?? "").trim().slice(0, 80), account, bank: String(m.bank ?? "").trim().slice(0, 80), proof: m.proof !== false };
  });
  if (!s.catalog.payments.some((m) => m.enabled)) return { error: "Keep at least one payment method on" };
  const noAccount = s.catalog.payments.find((m) => m.enabled && m.id !== "cod" && !m.account);
  if (noAccount) return { error: `Add the account number for ${noAccount.name}, or turn it off` };

  // page pictures and numbers
  for (const k of Object.keys(DEFAULT_SETTINGS.pages.images) as (keyof typeof DEFAULT_SETTINGS.pages.images)[]) s.pages.images[k] = img(s.pages.images[k]) || DEFAULT_SETTINGS.pages.images[k];
  s.pages.stats = { customers: num(s.pages.stats.customers, 0, 100_000_000), products: num(s.pages.stats.products, 0, 100_000), cities: num(s.pages.stats.cities, 0, 10_000) };
  s.pages.hakeemPhoto = img(s.pages.hakeemPhoto);
  if (!MENS_THEMES.some((m) => m.id === s.theme.mens)) s.theme.mens = DEFAULT_SETTINGS.theme.mens;
  s.pages.mensSpotlight = String(s.pages.mensSpotlight ?? "").trim();

  await saveSettings(s);
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Somebody asked not to get offers any more. */
export async function stopOffersAction(form: FormData) {
  await requireAdmin();
  const { stopSubscriber } = await import("@/lib/subscribers");
  await stopSubscriber(Number(form.get("id")) || 0);
  revalidatePath("/admin/offers");
}
