import "server-only";
import { getDb } from "../db";
import { TAG, cached } from "../cache";
import { getSettings } from "../settings";
import { makeT, type Dict, type LangInfo, type T } from "./core";
import { allEntries, CLIENT_SOURCES, type Entry } from "./registry";
import URDU from "./ur.json";

export type Language = LangInfo & { enabled: boolean; isDefault: boolean; headingFont: string | null; bodyFont: string | null; sort: number };

async function loadLanguages(): Promise<Language[]> {
  const db = await getDb();
  const r = await db.execute("SELECT * FROM languages ORDER BY sort, code");
  return r.rows.map((x) => ({
    code: String(x.code),
    name: String(x.name),
    dir: x.dir === "rtl" ? "rtl" : "ltr",
    enabled: Number(x.enabled) === 1,
    isDefault: Number(x.is_default) === 1,
    headingFont: x.heading_font ? String(x.heading_font) : null,
    bodyFont: x.body_font ? String(x.body_font) : null,
    sort: Number(x.sort),
  }));
}
export const getLanguages = cached(loadLanguages, "i18n:languages", [TAG.texts]);

export async function getLiveLanguages() {
  return (await getLanguages()).filter((l) => l.enabled || l.isDefault);
}
export async function getDefaultLang() {
  const all = await getLanguages();
  return all.find((l) => l.isDefault) ?? all[0];
}

async function loadTexts(lang: string): Promise<Dict> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT key, value FROM texts WHERE lang = ?", args: [lang] });
  return Object.fromEntries(r.rows.map((x) => [String(x.key), String(x.value)]));
}
// The bundled translation file is part of the cache key, so a new version of it is never hidden by an old cache.
const SEED = `${Object.keys(URDU).length}-${JSON.stringify(URDU).length}`;
export const getTexts = cached(loadTexts, `i18n:texts:${SEED}`, [TAG.texts]);

/** Every text of a language: its own value, else the default language's, else the English base. */
async function buildDict(lang: string): Promise<{ all: Dict; client: Dict }> {
  await getSettings();
  const entries = await allEntries();
  const def = await getDefaultLang();
  const own = await getTexts(lang);
  const fallback = def && def.code !== lang ? await getTexts(def.code) : {};
  const all: Dict = {};
  const client: Dict = {};
  for (const e of entries) {
    const v = own[e.key] || fallback[e.key] || e.base;
    all[e.key] = v;
    if (CLIENT_SOURCES.has(e.source)) client[e.key] = v;
  }
  return { all, client };
}
export const getDict = cached(buildDict, `i18n:dict:${SEED}`, [TAG.texts, TAG.products, TAG.settings]);

export async function getT(lang: string): Promise<T> {
  const info = (await getLanguages()).find((l) => l.code === lang);
  return makeT((await getDict(lang)).all, info?.dir === "rtl");
}

export async function langInfo(code: string): Promise<Language | null> {
  return (await getLiveLanguages()).find((l) => l.code === code) ?? null;
}

/** How many texts a language has filled, out of all texts. */
export async function progress(lang: string) {
  const entries = await allEntries();
  const own = await getTexts(lang);
  const def = await getDefaultLang();
  const done = def?.code === lang ? entries.length : entries.filter((e) => own[e.key]).length;
  return { done, total: entries.length };
}

export type { Entry };
