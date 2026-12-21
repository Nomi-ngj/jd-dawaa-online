// Safe copy of the shop database, even while the site is running.
//   npm run backup                    -> backups/jd-2026-12-21-1530.db (keeps the newest 30)
//   npm run backup -- --check FILE    -> opens a backup and counts its rows, to prove it can be restored
// Restore: stop the site, copy the backup over data/jd.db, start the site again.
import { createClient } from "@libsql/client";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const KEEP = 30;
const tables = ["products", "orders", "customers", "points_ledger", "settings", "texts", "languages"];

async function counts(file) {
  const db = createClient({ url: `file:${file}` });
  const out = {};
  for (const t of tables) {
    try {
      out[t] = Number((await db.execute(`SELECT COUNT(*) n FROM ${t}`)).rows[0].n);
    } catch {
      out[t] = "missing";
    }
  }
  const ok = (await db.execute("PRAGMA integrity_check")).rows[0];
  db.close();
  return { ...out, integrity: String(Object.values(ok)[0]) };
}

if (process.argv[2] === "--check") {
  const file = resolve(process.argv[3] || "");
  console.log(file, await counts(file));
  process.exit(0);
}

if (process.env.DATABASE_URL && !process.env.DATABASE_URL.startsWith("file:")) {
  console.error("This database is hosted (DATABASE_URL). Use your database host's backups instead.");
  process.exit(2);
}
const src = resolve(root, (process.env.DATABASE_URL || "file:./data/jd.db").replace(/^file:/, ""));
const dir = join(root, "backups");
mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().slice(0, 16).replace("T", "-").replace(":", "");
const dest = join(dir, `jd-${stamp}.db`);

const db = createClient({ url: `file:${src}` });
await db.execute({ sql: "VACUUM INTO ?", args: [dest] }); // consistent copy without stopping the site
db.close();

const a = await counts(src);
const b = await counts(dest);
const same = tables.every((t) => a[t] === b[t]) && b.integrity === "ok";
console.log(`${same ? "Backup OK" : "Backup DIFFERS"}: ${dest} (${(statSync(dest).size / 1024).toFixed(0)} KB)`, b);

const old = readdirSync(dir).filter((f) => /^jd-.*\.db$/.test(f)).sort().reverse().slice(KEEP);
for (const f of old) rmSync(join(dir, f));
process.exit(same ? 0 : 1);
