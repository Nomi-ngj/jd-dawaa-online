import "server-only";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { getDb } from "./db";

/*
 * Private settings that used to live in .env: the session key, the admin login, email keys and how
 * visitors reach the server. They are kept in their own table (never sent to the browser, never part of
 * the public site settings) and changed in Admin → Account & security / Email.
 * On first start the old .env values are copied in once, so nothing changes for an existing shop.
 */

export type AdminAccount = {
  email: string;
  hash: string;
  validAfter: number;
  revoked: Record<string, number>;
  totp?: { secret: string; last: number; backup: string[] }; // authenticator app: key, last step used, hashes of unused backup codes
  totpNew?: { secret: string; at: number }; // being set up, not asked for at sign-in yet
};
export type EmailConfig = { mode: "outbox" | "resend" | "smtp"; from: string; resendKey: string; smtpHost: string; smtpPort: number; smtpUser: string; smtpPass: string; testTo: string };
export type ProxyMode = "none" | "cloudflare" | "proxy";

let ready: Promise<void> | null = null;

declare global {
  // eslint-disable-next-line no-var
  var __jdProxy: ProxyMode | undefined; // shared by middleware and routes (separate bundles, same server)
  // eslint-disable-next-line no-var
  var __jdSecrets: Map<string, { v: string | null; at: number }> | undefined;
}
// one memory for every bundle, so a sign-out or new password counts everywhere at once
const memo = (globalThis.__jdSecrets ??= new Map());
/** How visitors arrive, read synchronously by the rate limiter. */
export const proxyMode = (): ProxyMode => globalThis.__jdProxy ?? "none";

async function table() {
  if (!ready) {
    ready = (async () => {
      const db = await getDb();
      await db.execute("CREATE TABLE IF NOT EXISTS secrets (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')))");
    })().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

async function read(key: string, maxAge = 5_000): Promise<string | null> {
  const m = memo.get(key);
  if (m && Date.now() - m.at < maxAge) return m.v;
  await table();
  const r = await (await getDb()).execute({ sql: "SELECT value FROM secrets WHERE key = ?", args: [key] });
  const v = r.rows.length ? String(r.rows[0].value) : null;
  memo.set(key, { v, at: Date.now() });
  return v;
}

async function write(key: string, value: string) {
  await table();
  await (await getDb()).execute({ sql: "INSERT INTO secrets (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at", args: [key, value] });
  memo.delete(key);
}

/** Write only if missing (safe when several server workers start together), then read what won. */
async function seed(key: string, make: () => Promise<string> | string) {
  const have = await read(key, 0);
  if (have !== null) return have;
  await (await getDb()).execute({ sql: "INSERT OR IGNORE INTO secrets (key, value) VALUES (?, ?)", args: [key, await make()] });
  memo.delete(key);
  return (await read(key, 0))!;
}

/* ---------------- session key (signs admin and customer cookies) ---------------- */
export async function sessionKey() {
  const env = process.env.SESSION_SECRET;
  // keep an existing .env key so people already signed in stay signed in after the move
  const v = await seed("session-key", () => (env && env.length >= 32 && !env.startsWith("change-me") ? env : randomBytes(48).toString("hex")));
  return new TextEncoder().encode(v);
}

/* ---------------- admin login ---------------- */
const parseAdmin = (s: string | null): AdminAccount | null => {
  if (!s) return null;
  const a = JSON.parse(s) as Partial<AdminAccount>;
  return a.email && a.hash ? { email: a.email, hash: a.hash, validAfter: a.validAfter ?? 0, revoked: a.revoked ?? {}, totp: a.totp, totpNew: a.totpNew } : null;
};

/** `fresh` before changing it, so another process's change isn't overwritten. */
export async function adminAccount(fresh = false): Promise<AdminAccount | null> {
  const have = parseAdmin(await read("admin", fresh ? 0 : 5_000));
  if (have) return have;
  const e = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const p = process.env.ADMIN_PASSWORD;
  if (!e || !p || (process.env.NODE_ENV === "production" && p.startsWith("change-me"))) return null; // no admin yet: the sign-in page explains how to create one
  await seed("admin", async () => JSON.stringify({ email: e, hash: await bcrypt.hash(p, 12), validAfter: 0, revoked: {} }));
  return parseAdmin(await read("admin", 0));
}

export async function saveAdminAccount(a: AdminAccount) {
  const now = Math.floor(Date.now() / 1000);
  for (const [k, exp] of Object.entries(a.revoked)) if (exp < now) delete a.revoked[k];
  await write("admin", JSON.stringify(a));
}

/* ---------------- email ---------------- */
export async function emailConfig(): Promise<EmailConfig> {
  const v = await seed("email", () => {
    const e = process.env;
    const mode = e.RESEND_API_KEY ? "resend" : e.SMTP_HOST && e.SMTP_USER ? "smtp" : "outbox";
    return JSON.stringify({ mode, from: e.EMAIL_FROM ?? "", resendKey: e.RESEND_API_KEY ?? "", smtpHost: e.SMTP_HOST ?? "", smtpPort: Number(e.SMTP_PORT || 465), smtpUser: e.SMTP_USER ?? "", smtpPass: e.SMTP_PASS ?? "", testTo: e.EMAIL_TEST_TO ?? "" });
  });
  return { mode: "outbox", from: "", resendKey: "", smtpHost: "", smtpPort: 465, smtpUser: "", smtpPass: "", testTo: "", ...(JSON.parse(v) as Partial<EmailConfig>) };
}

export async function saveEmailConfig(c: EmailConfig) {
  await write("email", JSON.stringify(c));
}

/* ---------------- how visitors reach the server (for rate limits) ---------------- */
export async function loadProxyMode() {
  const v = await read("proxy", 30_000);
  globalThis.__jdProxy = v === "cloudflare" || v === "proxy" ? v : "none";
  return globalThis.__jdProxy;
}

export async function saveProxyMode(m: ProxyMode) {
  await write("proxy", m);
  globalThis.__jdProxy = m;
}

/** Last 4 characters only, for showing that a key is saved. */
export const masked = (s: string) => (s ? `•••• ${s.slice(-4)}` : "");
