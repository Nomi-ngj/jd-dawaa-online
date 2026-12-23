import { NextResponse } from "next/server";
import { trackOrder } from "@/lib/queries";
import { accountLimit, rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "track", 15)) return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  const b = ((await req.json().catch(() => null)) ?? {}) as { orderNo?: string; phone?: string };
  if (!b.orderNo || !b.phone) return NextResponse.json({ error: "Enter your order number and phone" }, { status: 400 });
  // guesses against one order count together, whatever address they come from
  if (!accountLimit("track", String(b.orderNo).slice(0, 30), 20, 15 * 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  const r = await trackOrder(String(b.orderNo), String(b.phone));
  if (!r) return NextResponse.json({ error: "We couldn't find an order with these details. Please check and try again." }, { status: 404 });
  // only what the tracking page shows; never the address, email or payment screenshot
  const { orderNo, status, courier, trackingNo, items, total } = r.order;
  return NextResponse.json({ order: { orderNo, status, courier, trackingNo, items, total }, events: r.events });
}
