const hits = new Map<string, number[]>();

/** Very small in-memory rate limiter: max `limit` requests per `windowMs` per key. */
export function rateLimit(req: Request, bucket: string, limit = 8, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = bucket + ":" + ip;
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  arr.push(now);
  hits.set(key, arr);
  return arr.length <= limit;
}
