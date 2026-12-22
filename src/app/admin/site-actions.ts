"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/settings";

async function requireAdmin() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) redirect("/admin/login");
}

function back(to: string, note: string): never {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  redirect(`${to}?note=${encodeURIComponent(note)}`);
}

/** Admin → Search engines: site address, share picture, listing on/off. */
export async function saveSeoSettings(form: FormData) {
  await requireAdmin();
  const s = await getSettings(true);
  const url = String(form.get("siteUrl") || "").trim().replace(/\/+$/, "");
  if (url && !/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(url)) back("/admin/seo", "error:The website address must look like https://jddawaa.pk (no page path).");
  const image = String(form.get("shareImage") || "").trim();
  if (image && !/^(\/[\w./-]+|https:\/\/\S+)\.(jpe?g|png|webp)$/i.test(image)) back("/admin/seo", "error:The share picture must be a .jpg, .png or .webp, like /images/hero.jpg.");
  s.seo = { siteUrl: url, shareImage: image || "/images/jd-hero-oils-lineup.jpg", indexing: form.get("indexing") === "on" };
  await saveSettings(s);
  back("/admin/seo", "Saved.");
}

/** Admin → Analytics: own counter on/off and optional outside tracking ids. */
export async function saveAnalyticsSettings(form: FormData) {
  await requireAdmin();
  const s = await getSettings(true);
  const id = (name: string, re: RegExp, label: string) => {
    const v = String(form.get(name) || "").trim();
    if (v && !re.test(v)) back("/admin/analytics", `error:${label} doesn't look right.`);
    return v;
  };
  s.analytics = {
    enabled: form.get("enabled") === "on",
    ga4: id("ga4", /^G-[A-Z0-9]{4,20}$/i, "The Google Analytics id (G-XXXXXXX)"),
    metaPixel: id("metaPixel", /^\d{6,20}$/, "The Meta pixel id (numbers only)"),
    tiktokPixel: id("tiktokPixel", /^[A-Z0-9]{10,30}$/i, "The TikTok pixel id"),
  };
  await saveSettings(s);
  back("/admin/analytics", "Saved.");
}

/** Admin → Reviews: add a real review a customer sent (e.g. on WhatsApp). */
export async function addReviewAction(form: FormData) {
  await requireAdmin();
  const { addReview } = await import("@/lib/reviews");
  const productId = Number(form.get("productId"));
  const name = String(form.get("name") || "").trim().slice(0, 60);
  const city = String(form.get("city") || "").trim().slice(0, 40);
  const rating = Math.round(Number(form.get("rating")));
  const text = String(form.get("text") || "").trim().slice(0, 1000);
  const orderNo = String(form.get("orderNo") || "").trim().slice(0, 30);
  if (!productId) back("/admin/reviews", "error:Choose the product.");
  if (!name) back("/admin/reviews", "error:Write the customer's name (first name is enough).");
  if (!(rating >= 1 && rating <= 5)) back("/admin/reviews", "error:Choose 1 to 5 stars.");
  if (text.length < 5) back("/admin/reviews", "error:Write what the customer said.");
  await addReview({ productId, name, city, rating, text, orderNo });
  back("/admin/reviews", "Review added. The product's stars are updated.");
}

export async function deleteReviewAction(form: FormData) {
  await requireAdmin();
  const { deleteReview } = await import("@/lib/reviews");
  await deleteReview(Number(form.get("id")));
  back("/admin/reviews", "Review deleted.");
}
