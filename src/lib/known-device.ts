import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { clientIp, hit } from "./ratelimit";
import { sessionKey } from "./secrets";

/*
 * Password guessing limits that can't be used to lock the real owner out.
 * Wrong guesses count per visitor (9) and for the account from everywhere together (40). A browser that has
 * signed in to that account before carries a signed "known device" cookie and has only its own counter, so it
 * can still sign in while many others are guessing. The cookie gives no access by itself.
 */
const WIN = 15 * 60_000;
type Kind = "admin" | "customer";
const cookieName = (k: Kind) => (k === "admin" ? "jd_known_admin" : "jd_known");
const sign = async (k: Kind, who: string, id: string) => createHmac("sha256", await sessionKey()).update(`known:${k}:${who}:${id}`).digest("hex");
const norm = (who: string) => who.trim().toLowerCase();

async function counters(k: Kind, who: string): Promise<[string, number][]> {
  const [id = "", sig = ""] = ((await cookies()).get(cookieName(k))?.value ?? "").split(".");
  const want = Buffer.from(await sign(k, norm(who), id));
  const got = Buffer.from(sig);
  const known = id.length === 24 && got.length === want.length && timingSafeEqual(got, want);
  if (known) return [[`pw:${k}:device:${id}`, 9]];
  return [[`pw:${k}:${norm(who)}:${clientIp(await headers())}`, 9], [`pw:${k}:${norm(who)}`, 40]];
}

/** False when this account (or this known device) has had too many wrong passwords in 15 minutes. */
export async function mayTry(k: Kind, who: string) {
  return (await counters(k, who)).every(([key, limit]) => hit(key, 0, limit - 1, WIN));
}

export async function wrongPassword(k: Kind, who: string) {
  for (const [key, limit] of await counters(k, who)) hit(key, 1, limit, WIN);
}

export async function rememberDevice(k: Kind, who: string) {
  const id = randomBytes(12).toString("hex");
  (await cookies()).set({ name: cookieName(k), value: `${id}.${await sign(k, norm(who), id)}`, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365 });
}
