import "server-only";
import { getDb } from "./db";
import { mergeSettings, setRuntimeSettings, type SiteSettings } from "./site-settings";
import { TAG, cached, refreshStore } from "./cache";

async function loadSaved(): Promise<unknown> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT value FROM settings WHERE key = 'site'", args: [] });
  try {
    return r.rows[0] ? JSON.parse(String(r.rows[0].value)) : null;
  } catch {
    return null;
  }
}
const readSaved = cached(loadSaved, "settings:site", [TAG.settings]);

/** Site settings (cached until they are saved again) — also makes them available to S(). */
export async function getSettings(force = false): Promise<SiteSettings> {
  const current = mergeSettings((force ? await loadSaved() : await readSaved()) as Parameters<typeof mergeSettings>[0]);
  setRuntimeSettings(current);
  return current;
}

export async function saveSettings(s: SiteSettings) {
  const db = await getDb();
  await db.execute({
    sql: "INSERT INTO settings (key, value, updated_at) VALUES ('site', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    args: [JSON.stringify(s)],
  });
  refreshStore(TAG.settings);
  return getSettings(true);
}
