"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { TAG, refreshStore } from "@/lib/cache";
import { getLanguages, progress } from "@/lib/i18n/server";
import { allEntries } from "@/lib/i18n/registry";

async function requireAdmin() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) redirect("/admin/login");
}

/** Words that are already pages of the store, so they can't be language codes. */
const TAKEN = new Set(["api", "admin", "shop", "faq", "cart", "blog", "about", "contact", "consult", "order", "search", "account", "product", "concern", "checkout", "wishlist", "images", "uploads", "privacy", "sitemap", "robots"]);

function done(to: string, note: string): never {
  refreshStore(TAG.texts);
  revalidatePath("/admin", "layout");
  redirect(`${to}${to.includes("?") ? "&" : "?"}note=${encodeURIComponent(note)}`);
}

/** Read an uploaded JSON file of { "key": "text" }. Unknown keys and empty values are skipped. */
async function readJson(file: FormDataEntryValue | null): Promise<Record<string, string> | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (file.size > 3_000_000) throw new Error("The file is too big (over 3 MB).");
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("This file is not valid JSON. Download a JSON from this page, fill in the values and upload it again.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("The JSON must be one object of \"key\": \"text\" pairs.");
  return data as Record<string, string>;
}

async function writeTexts(lang: string, data: Record<string, unknown>) {
  const known = new Set((await allEntries()).map((e) => e.key));
  const rows = Object.entries(data).filter(([k, v]) => known.has(k) && typeof v === "string" && v.trim() !== "");
  const db = await getDb();
  for (let i = 0; i < rows.length; i += 300) {
    await db.batch(
      rows.slice(i, i + 300).map(([k, v]) => ({ sql: "INSERT INTO texts (key, lang, value) VALUES (?, ?, ?) ON CONFLICT(key, lang) DO UPDATE SET value = excluded.value", args: [k, lang, String(v)] })),
      "write",
    );
  }
  const skipped = Object.keys(data).length - rows.length;
  return { saved: rows.length, skipped };
}

export async function saveLanguage(form: FormData) {
  await requireAdmin();
  const db = await getDb();
  const isNew = form.get("new") === "1";
  const code = String(form.get("code") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const dir = form.get("dir") === "rtl" ? "rtl" : "ltr";
  const heading = String(form.get("heading") ?? "").trim() || null;
  const body = String(form.get("body") ?? "").trim() || null;
  if (!/^[a-z]{2,3}(-[a-z]{2})?$/.test(code)) done("/admin/languages", "error:The code must be 2 or 3 small letters, like ar, es or pa.");
  if (TAKEN.has(code)) done("/admin/languages", `error:"${code}" is already a page address. Use another code.`);
  if (!name) done("/admin/languages", "error:Please type the language's name.");
  const exists = (await getLanguages()).some((l) => l.code === code);
  if (isNew) {
    if (exists) done("/admin/languages", `error:${code} already exists.`);
    const sort = (await getLanguages()).length;
    await db.execute({ sql: "INSERT INTO languages (code,name,dir,enabled,is_default,heading_font,body_font,sort) VALUES (?,?,?,0,0,?,?,?)", args: [code, name, dir, heading, body, sort] });
    let note = `${name} added. Translate its texts, then turn it on.`;
    try {
      const data = await readJson(form.get("json"));
      if (data) {
        const r = await writeTexts(code, data);
        note = `${name} added with ${r.saved} texts from the file${r.skipped ? ` (${r.skipped} empty or unknown skipped)` : ""}.`;
      }
    } catch (e) {
      note = `${name} added, but the file was not read: ${(e as Error).message}`;
    }
    done(`/admin/languages`, note);
  }
  if (!exists) done("/admin/languages", "error:Language not found.");
  await db.execute({ sql: "UPDATE languages SET name=?, dir=?, heading_font=?, body_font=? WHERE code=?", args: [name, dir, heading, body, code] });
  if (form.get("is_default") === "on") {
    const p = await progress(code);
    if (p.done < p.total) done("/admin/languages", `error:${name} can become the default only when all its texts are translated.`);
    await db.batch([{ sql: "UPDATE languages SET is_default = 0", args: [] }, { sql: "UPDATE languages SET is_default = 1, enabled = 1 WHERE code = ?", args: [code] }], "write");
  }
  done("/admin/languages", `${name} saved.`);
}

export async function toggleLanguage(form: FormData) {
  await requireAdmin();
  const code = String(form.get("code"));
  const l = (await getLanguages()).find((x) => x.code === code);
  if (!l || l.isDefault) done("/admin/languages", "error:The default language is always on.");
  if (!l.enabled) {
    const p = await progress(code);
    if (p.done < p.total) done("/admin/languages", `error:Fill the other ${p.total - p.done} texts to turn ${l.name} on.`);
  }
  const db = await getDb();
  await db.execute({ sql: "UPDATE languages SET enabled = ? WHERE code = ?", args: [l.enabled ? 0 : 1, code] });
  done("/admin/languages", `${l.name} is now ${l.enabled ? "off" : "on"}.`);
}

export async function deleteLanguage(form: FormData) {
  await requireAdmin();
  const code = String(form.get("code"));
  const l = (await getLanguages()).find((x) => x.code === code);
  if (!l || l.isDefault || code === "en") done("/admin/languages", "error:This language can't be deleted.");
  const db = await getDb();
  await db.batch([{ sql: "DELETE FROM texts WHERE lang = ?", args: [code] }, { sql: "DELETE FROM languages WHERE code = ?", args: [code] }], "write");
  done("/admin/languages", `${l.name} and its translations were deleted.`);
}

export async function importLanguage(form: FormData) {
  await requireAdmin();
  const code = String(form.get("code"));
  const back = String(form.get("back") || "/admin/languages");
  const l = (await getLanguages()).find((x) => x.code === code);
  if (!l) done(back, "error:Language not found.");
  try {
    const data = await readJson(form.get("json"));
    if (!data) done(back, "error:Choose a JSON file first.");
    const r = await writeTexts(code, data);
    done(back, `${r.saved} ${l.name} texts saved from the file${r.skipped ? `, ${r.skipped} empty or unknown skipped` : ""}.`);
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")) throw e;
    done(back, `error:${(e as Error).message}`);
  }
}

export async function saveTranslations(form: FormData) {
  await requireAdmin();
  const lang = String(form.get("lang"));
  const back = String(form.get("back") || `/admin/translations?lang=${lang}`);
  const l = (await getLanguages()).find((x) => x.code === lang);
  if (!l) done(back, "error:Language not found.");
  const db = await getDb();
  const set: { sql: string; args: string[] }[] = [];
  for (const [name, value] of form.entries()) {
    if (!name.startsWith("t:") || typeof value !== "string") continue;
    const key = name.slice(2);
    // an empty box removes the translation (the default language's text is shown instead)
    set.push(value.trim() ? { sql: "INSERT INTO texts (key, lang, value) VALUES (?, ?, ?) ON CONFLICT(key, lang) DO UPDATE SET value = excluded.value", args: [key, lang, value] } : { sql: "DELETE FROM texts WHERE key = ? AND lang = ?", args: [key, lang] });
  }
  for (let i = 0; i < set.length; i += 300) await db.batch(set.slice(i, i + 300), "write");
  done(back, `Saved. The website shows the new ${l.name} texts now.`);
}
