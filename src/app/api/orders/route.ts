import { publicError } from "@/lib/safe";
import { orderCookie } from "@/lib/order-cookie";
import { after, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createOrder } from "@/lib/queries";
import { firstError, orderSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";
import { currentCustomerId } from "@/lib/customer";
import { sendOrderEmails } from "@/lib/order-email";
import { addSubscriber } from "@/lib/subscribers";

export async function POST(req: Request) {
  if (!rateLimit(req, "orders", 6)) return NextResponse.json({ error: "Too many attempts. Please wait a minute and try again." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  try {
    const customerId = await currentCustomerId();
    const { orderNo, orderId, total, earned } = await createOrder({ ...parsed.data, customerId, redeemPoints: customerId ? parsed.data.redeemPoints : 0 });
    const { offers, email, firstName, lastName } = parsed.data;
    // the order is already saved: a problem with the offers list must not look like a failed order
    if (offers && email) await addSubscriber({ email, firstName, lastName, source: "checkout" }).catch((e) => console.error("offers list", e));
    const lang = (await cookies()).get("jd-lang")?.value;
    after(() => sendOrderEmails(orderId, lang)); // the customer doesn't wait for the emails
    const res = NextResponse.json({ orderNo, total, earned });
    // lets this browser view the confirmation page for its own order
    res.cookies.set(await orderCookie(orderNo));
    return res;
  } catch (e) {
    return NextResponse.json({ error: publicError(e, "Something went wrong. Please try again.") }, { status: 400 });
  }
}
