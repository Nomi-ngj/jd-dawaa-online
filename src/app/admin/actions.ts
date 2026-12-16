"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { SESSION_COOKIE, checkCredentials, createSession, verifySession } from "@/lib/auth";
import { deleteProduct, saveProduct, setConsultationStatus, updateOrder, type ProductInput } from "@/lib/queries";
import { ORDER_STATUSES, type OrderStatus, type Variant } from "@/lib/types";

async function requireAdmin() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) redirect("/admin/login");
  return s;
}

const attempts = new Map<string, number[]>();

export async function loginAction(_: unknown, form: FormData) {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  const key = email.toLowerCase();
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 8) return { error: "Too many attempts. Please wait 15 minutes." };
  if (!checkCredentials(email, password)) {
    attempts.set(key, [...recent, now]);
    return { error: "Incorrect email or password." };
  }
  attempts.delete(key);
  const token = await createSession(email);
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 7 });
  const next = String(form.get("next") ?? "/admin");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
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
  if (!Number.isFinite(price) || price <= 0) return { error: "Enter a valid price" };

  // uploads
  const images = lines(form.get("images"));
  const files = form.getAll("upload").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length) {
    const dir = path.join(process.cwd(), "data", "uploads");
    await mkdir(dir, { recursive: true });
    for (const f of files) {
      if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) return { error: `${f.name}: only JPG, PNG, WebP or AVIF images` };
      if (f.size > 5 * 1024 * 1024) return { error: `${f.name} is larger than 5 MB` };
      const ext = f.type.split("/")[1].replace("jpeg", "jpg");
      const fname = `${slugify(name)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      await writeFile(path.join(dir, fname), Buffer.from(await f.arrayBuffer()));
      images.push(`/uploads/${fname}`);
    }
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
    rating: Math.min(5, Math.max(0, Number(form.get("rating") || 4.5))),
    reviews: Math.max(0, Number(form.get("reviews") || 0)),
    stock: Math.max(0, Number(form.get("stock") || 0)),
    featured: form.get("featured") === "on",
    active: form.get("active") === "on",
  };
  try {
    await saveProduct(input, id);
  } catch (e) {
    const msg = (e as Error).message;
    return { error: msg.includes("UNIQUE") ? "Another product already uses this URL slug" : msg };
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function deleteProductAction(form: FormData) {
  await requireAdmin();
  await deleteProduct(Number(form.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProductAction(form: FormData) {
  await requireAdmin();
  const { getProductById } = await import("@/lib/queries");
  const p = await getProductById(Number(form.get("id")));
  if (!p) return;
  const field = String(form.get("field"));
  const { id: _id, createdAt: _c, ...rest } = p;
  void _id;
  void _c;
  if (field === "active") rest.active = !p.active;
  if (field === "featured") rest.featured = !p.featured;
  await saveProduct(rest, p.id);
  revalidatePath("/admin/products");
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
  const { mergeSettings } = await import("@/lib/site-settings");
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
  await saveSettings(s);
  revalidatePath("/", "layout");
  return { ok: true };
}
