import "server-only";
import { getDb } from "./db";
import { mergeSettings, setRuntimeSettings, type SiteSettings } from "./site-settings";

let loadedAt = 0;
let current: SiteSettings | null = null;

/** Load settings from the database (re-read at most every 10 seconds) and make them available to S(). */
export async function getSettings(force = false): Promise<SiteSettings> {
  if (!force && current && Date.now() - loadedAt < 10_000) return current;
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT value FROM settings WHERE key = 'site'", args: [] });
  let saved = null;
  try {
    saved = r.rows[0] ? JSON.parse(String(r.rows[0].value)) : null;
  } catch {
    saved = null;
  }
  current = mergeSettings(saved);
  loadedAt = Date.now();
  setRuntimeSettings(current);
  return current;
}

export async function saveSettings(s: SiteSettings) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO settings (key, value, updated_at) VALUES ('site', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    args: [JSON.stringify(s)],
  });
  return getSettings(true);
}
