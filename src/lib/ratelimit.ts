import { SOCKET_HEADER } from "./real-address";
import { proxyMode } from "./secrets";

const hits = new Map<string, { at: number[]; until: number }>();
const MAX_KEYS = 50_000;

type HeaderBag = { get(name: string): string | null };

/** IPv6 visitors own a whole /64 block, so the block counts as one visitor. */
function tidy(ip: string) {
  const v = ip.trim().replace(/^::ffff:/i, "").slice(0, 64);
  return v.includes(":") && v !== "::1" ? v.toLowerCase().split(":").slice(0, 4).join(":") : v;
}
const local = (ip: string) => ip === "::1" || ip.startsWith("127.");

/**
 * The visitor's address. The connection's own address can't be faked, so it is used directly, unless the
 * connection comes from this same computer: then a tunnel or proxy here (cloudflared, nginx, Caddy) is
 * passing visitors on, and it writes the real address LAST in X-Forwarded-For.
 * Admin → Account & security is only needed when the proxy runs on another machine.
 */
export function clientIp(h: HeaderBag) {
  const socket = tidy(h.get(SOCKET_HEADER) ?? "");
  const last = tidy((h.get("x-forwarded-for") ?? "").split(",").pop() ?? "");
  const mode = proxyMode();
  const cf = tidy(h.get("cf-connecting-ip") ?? "");
  if (mode === "cloudflare" && cf) return cf;
  if (mode === "proxy" && last) return last;
  if (socket && !local(socket)) return socket;
  return last || socket || "local";
}

/** Count `add` hits for `key`; true while the key stays within `limit` per `windowMs`. */
export function hit(key: string, add: number, limit: number, windowMs: number) {
  const now = Date.now();
  const at = (hits.get(key)?.at ?? []).filter((t) => now - t < windowMs);
  // past the limit there is no need to remember more
  for (let i = 0; i < add && at.length <= limit; i++) at.push(now);
  hits.delete(key); // put back at the end: the first keys are the ones unused for longest
  if (at.length) hits.set(key, { at, until: now + windowMs });
  if (hits.size > MAX_KEYS) {
    for (const [k, v] of hits) if (v.until < now) hits.delete(k);
    for (const k of hits.keys()) {
      if (hits.size <= MAX_KEYS * 0.9) break;
      hits.delete(k);
    }
  }
  return at.length <= limit;
}

/**
 * Small in-memory limiter: max `limit` requests per `windowMs` per visitor. There is no limit for the whole
 * shop on purpose: one person could use it up and stop everybody else from ordering.
 */
export function rateLimit(req: Request, bucket: string, limit = 8, windowMs = 60_000) {
  return hit(`${bucket}:${clientIp(req.headers)}`, 1, limit, windowMs);
}

/** Limit for one account, order or email, whatever address the requests come from. */
export function accountLimit(bucket: string, who: string, limit: number, windowMs: number) {
  return hit(`${bucket}#${who.trim().toLowerCase()}`, 1, limit, windowMs);
}
