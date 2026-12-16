import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { claimOrderPoints, currentCustomerId } from "@/lib/customer";
import { getOrderByNo } from "@/lib/queries";
import { fail } from "@/lib/account-api";

/** Signed-in customer adds the points from a guest order placed on this device. */
export async function POST(req: Request) {
  const cid = await currentCustomerId();
  if (!cid) return fail("Please sign in first", 401);
  const { orderNo } = (await req.json().catch(() => ({}))) as { orderNo?: string };
  const order = orderNo ? await getOrderByNo(orderNo) : null;
  if (!order || (await cookies()).get("jd_order")?.value !== order.orderNo) return fail("Order not found", 404);
  try {
    const points = await claimOrderPoints(order.id, cid);
    return NextResponse.json({ ok: true, points });
  } catch (e) {
    return fail((e as Error).message);
  }
}
