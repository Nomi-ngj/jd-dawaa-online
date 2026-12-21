import { NextResponse } from "next/server";
import { z } from "zod";
import { cookies } from "next/headers";
import { recordEvent } from "@/lib/analytics";
import { rateLimit } from "@/lib/ratelimit";
import { getSettings } from "@/lib/settings";
import { SESSION_COOKIE } from "@/lib/auth";

const id = z.string().regex(/^[a-z0-9-]{8,40}$/);
const text = (max: number) => z.string().trim().max(max).optional().default("");
const schema = z.object({
  type: z.enum(["view", "add", "checkout", "order"]),
  vid: id,
  sid: id,
  path: z.string().max(200).regex(/^\/[^\s?#]*$/),
  lang: z.string().regex(/^[a-z]{2,3}(-[a-z]{2})?$/),
  source: text(40),
  medium: text(40),
  campaign: text(80),
  device: z.enum(["mobile", "desktop"]),
  value: z.number().min(0).max(10_000_000).optional().default(0),
});

const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|headless|curl|wget|python|axios/i;
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ._-]/g, "").slice(0, 80);

/** The visit counter (see components/Analytics.tsx). Always answers 204 so it never shows errors to visitors. */
export async function POST(req: Request) {
  const ok = new NextResponse(null, { status: 204 });
  if (BOTS.test(req.headers.get("user-agent") || "")) return ok;
  if ((await cookies()).get(SESSION_COOKIE)) return ok; // the shop's own staff, signed in to admin
  if (!rateLimit(req, "t", 120)) return ok;
  const s = await getSettings();
  if (!s.analytics.enabled) return ok;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return ok;
  const e = parsed.data;
  await recordEvent({ ...e, source: clean(e.source) || "direct", medium: clean(e.medium), campaign: clean(e.campaign) }).catch(() => undefined);
  return ok;
}
