import { NextResponse } from "next/server";
import { createOrder } from "@/lib/queries";
import { firstError, orderSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";
import { currentCustomerId } from "@/lib/customer";

export async function POST(req: Request) {
  if (!rateLimit(req, "orders", 6)) return NextResponse.json({ error: "Too many attempts. Please wait a minute and try again." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  try {
    const customerId = await currentCustomerId();
    const { orderNo, total, earned } = await createOrder({ ...parsed.data, customerId, redeemPoints: customerId ? parsed.data.redeemPoints : 0 });
    const res = NextResponse.json({ orderNo, total, earned });
    // lets this browser view the confirmation page for its own order
    res.cookies.set("jd_order", orderNo, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30, secure: process.env.NODE_ENV === "production" });
    return res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message || "Could not place order" }, { status: 400 });
  }
}
