import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { getOrderByNo } from "@/lib/queries";
import { attachProof, isProofName, proofExists } from "@/lib/payment-proof";

const schema = z.object({ orderNo: z.string().max(30), proofId: z.string().refine(isProofName) });

/** Send a payment screenshot after ordering, from the order page (same device only). */
export async function POST(req: Request) {
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const order = await getOrderByNo(p.data.orderNo);
  if (!order || (await cookies()).get("jd_order")?.value !== order.orderNo) return NextResponse.json({ error: "We couldn't find this order on this device." }, { status: 403 });
  if (order.payment === "cod" || order.paymentStatus === "verified") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  if (!(await proofExists(p.data.proofId))) return NextResponse.json({ error: "Please upload a picture (JPG, PNG or WebP)." }, { status: 400 });
  await attachProof(order.id, p.data.proofId);
  return NextResponse.json({ ok: true });
}
