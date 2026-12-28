import { getDb } from "./db";

/** People who asked for offers by email. Nobody is added without ticking the box or filling the form themselves. */
export type Subscriber = { id: number; email: string; firstName: string; lastName: string; lang: string; source: string; active: boolean; createdAt: string; downloadedAt: string | null };

/** Adds an email, or switches it back on when the person signs up again. A known name is never blanked. */
export async function addSubscriber(s: { email: string; firstName?: string; lastName?: string; lang?: string; source: "checkout" | "footer" }) {
  const db = await getDb();
  await db.execute({
    sql: `INSERT INTO subscribers (email, first_name, last_name, lang, source) VALUES (?,?,?,?,?)
          ON CONFLICT(email) DO UPDATE SET
            first_name = CASE WHEN excluded.first_name <> '' THEN excluded.first_name ELSE first_name END,
            last_name = CASE WHEN excluded.first_name <> '' THEN excluded.last_name ELSE last_name END,
            downloaded_at = CASE WHEN active = 0 THEN NULL ELSE downloaded_at END,
            active = 1`,
    args: [s.email.trim().toLowerCase(), s.firstName?.trim() ?? "", s.lastName?.trim() ?? "", s.lang ?? "en", s.source],
  });
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const r = await (await getDb()).execute("SELECT * FROM subscribers WHERE active = 1 ORDER BY id DESC");
  return r.rows.map((x) => ({
    id: Number(x.id), email: String(x.email), firstName: String(x.first_name), lastName: String(x.last_name), lang: String(x.lang), source: String(x.source),
    active: true, createdAt: String(x.created_at), downloadedAt: x.downloaded_at ? String(x.downloaded_at) : null,
  }));
}

export async function markDownloaded(ids: number[]) {
  const db = await getDb();
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400);
    await db.execute({ sql: `UPDATE subscribers SET downloaded_at = datetime('now') WHERE id IN (${part.map(() => "?").join(",")})`, args: part });
  }
}

/** The person asked to stop: kept as "off", so an old list can't bring them back by mistake. */
export async function stopSubscriber(id: number) {
  await (await getDb()).execute({ sql: "UPDATE subscribers SET active = 0 WHERE id = ?", args: [id] });
}

/** New people waiting for an offer, when it is time to remind the owner: 10 or more, or somebody waiting for two weeks. */
export async function offerReminder(): Promise<number> {
  const r = await (await getDb()).execute("SELECT COUNT(*) n, MIN(created_at) < datetime('now', '-14 days') old FROM subscribers WHERE active = 1 AND downloaded_at IS NULL");
  const n = Number(r.rows[0].n);
  return n >= 10 || (n > 0 && Number(r.rows[0].old)) ? n : 0;
}

/** One value for a CSV file. A leading = + - @ would run as a formula in Excel or Google Sheets, so it is made plain text. */
export const csvCell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""').replace(/[\r\n]+/g, " ")}"`;
