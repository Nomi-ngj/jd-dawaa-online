import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { forfeitOrderPoints } from "@/lib/customer";
import { getOrderByNo } from "@/lib/queries";
import { fail } from "@/lib/account-api";

export async function POST(req: Request) {
  const { orderNo } = (await req.json().catch(() => ({}))) as { orderNo?: string };
  const order = orderNo ? await getOrderByNo(orderNo) : null;
  if (!order || (await cookies()).get("jd_order")?.value !== order.orderNo) return fail("Order not found", 404);
  await forfeitOrderPoints(order.id);
  return NextResponse.json({ ok: true });
}
