import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { adminAccount, saveAdminAccount, sessionKey } from "./secrets";

export const SESSION_COOKIE = "jd_admin";
const DAYS = 7;

/** A signed admin cookie value with its own id, so one device can be signed out on its own. */
export async function createSession(email: string) {
  return new SignJWT({ email, role: "admin", ms: Date.now() })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(randomBytes(12).toString("hex"))
    .setIssuedAt()
    .setExpirationTime(`${DAYS}d`)
    .sign(await sessionKey());
}

export const sessionCookie = (token: string) =>
  ({ name: SESSION_COOKIE, value: token, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * DAYS }) as const;

/** The admin behind a cookie, or null: wrong signature, expired, signed out, or issued before a password change. */
export async function verifySession(token?: string | null) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await sessionKey(), { algorithms: ["HS256"] });
    if (payload.role !== "admin") return null;
    const a = await adminAccount();
    if (!a || String(payload.email) !== a.email) return null;
    if (Number(payload.ms ?? (payload.iat ?? 0) * 1000) < a.validAfter) return null;
    if (payload.jti && a.revoked[payload.jti]) return null;
    return { email: a.email, jti: payload.jti ?? "", exp: payload.exp ?? 0 };
  } catch {
    return null;
  }
}

// compared even when the email is wrong, so the answer time doesn't reveal whether an email is the admin's
const DUMMY = "$2b$12$DTqB.pThIuV.WofVcuGb5eu5kpKR5wqvY/x9LRbIhJQ9UeQPJXkMu";

export async function checkCredentials(email: string, password: string) {
  const a = await adminAccount();
  const same = !!a && email.trim().toLowerCase() === a.email;
  const ok = await bcrypt.compare(password, same ? a!.hash : DUMMY);
  return same && ok;
}

/** Sign out just this cookie (Sign out button). */
export async function revokeSession(token?: string | null) {
  const s = await verifySession(token);
  const a = await adminAccount(true);
  if (!s || !a || !s.jti) return;
  a.revoked[s.jti] = s.exp;
  await saveAdminAccount(a);
}

/** Every admin cookie issued before now stops working (sign out on all devices, password change). */
export async function revokeAllSessions() {
  const a = await adminAccount(true);
  if (!a) return;
  a.validAfter = Date.now();
  a.revoked = {};
  await saveAdminAccount(a);
}

export async function changeAdminLogin(email: string, newPassword: string | null) {
  const a = await adminAccount(true);
  if (!a) return;
  a.email = email.trim().toLowerCase();
  if (newPassword) a.hash = await bcrypt.hash(newPassword, 12);
  await saveAdminAccount(a);
}

/**
 * First line of EVERY admin page and action. The middleware also checks, but a page must never rely on it:
 * an address the middleware skips would otherwise show customers' data (scripts/check-security.mjs tests this).
 */
export async function requireAdmin() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) redirect("/admin/login");
  return s;
}
