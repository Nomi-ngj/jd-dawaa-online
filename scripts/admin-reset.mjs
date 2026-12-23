// Creates the admin account, or sets a new sign-in when the password is lost. Run it on the server:
//   npm run admin:reset
// It works on the shop's database directly, so only somebody with access to this computer can use it.
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { existsSync, readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const env = existsSync(".env") ? Object.fromEntries(readFileSync(".env", "utf8").split("\n").filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "")])) : {};
let hide = false;
const out = new Writable({ write(c, _e, cb) { if (!hide) process.stdout.write(c); cb(); } });
const rl = createInterface({ input: process.stdin, output: out, terminal: Boolean(process.stdin.isTTY) });
const lines = rl[Symbol.asyncIterator]();
const ask = async (q, secret) => {
  process.stdout.write(q);
  hide = Boolean(secret);
  const v = (await lines.next()).value ?? "";
  if (secret) process.stdout.write("\n");
  hide = false;
  return v.trim();
};
const email = (await ask("Admin email: ")).toLowerCase();
const password = await ask("New password (at least 10 characters, not shown): ", true);
const again = await ask("New password again: ", true);
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("That email doesn't look right.");
if (password.length < 10) throw new Error("Use at least 10 characters.");
if (password !== again) throw new Error("The two passwords are different.");

const db = createClient({ url: process.env.DATABASE_URL || env.DATABASE_URL || "file:./data/jd.db", authToken: process.env.DATABASE_AUTH_TOKEN || env.DATABASE_AUTH_TOKEN || undefined });
await db.execute("CREATE TABLE IF NOT EXISTS secrets (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')))");
const value = JSON.stringify({ email, hash: await bcrypt.hash(password, 12), validAfter: Date.now(), revoked: {} });
await db.execute({ sql: "INSERT INTO secrets (key, value) VALUES ('admin', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')", args: [value] });
console.log("Done. Sign in at /admin with the new details. All other devices were signed out.");
process.exit(0);
