import { NextResponse } from "next/server";
import { trackOrder } from "@/lib/queries";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "track", 15)) return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  const b = (await req.json().catch(() => ({}))) as { orderNo?: string; phone?: string };
  if (!b.orderNo || !b.phone) return NextResponse.json({ error: "Enter your order number and phone" }, { status: 400 });
  const r = await trackOrder(String(b.orderNo), String(b.phone));
  if (!r) return NextResponse.json({ error: "We couldn't find an order with these details. Please check and try again." }, { status: 404 });
  return NextResponse.json(r);
}
