import { publicError } from "@/lib/safe";
import { ownsOrder } from "@/lib/order-cookie";
import bcrypt from "bcryptjs";
import { createCode, findCustomerByEmail } from "@/lib/customer";
import { getOrderByNo } from "@/lib/queries";
import { fail, noEmailYet, sendCodeResponse } from "@/lib/account-api";
import { claimSchema, firstError } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

/** Guest wants to keep the points from the order they just placed: set a password, then verify email. */
export async function POST(req: Request) {
  if (!rateLimit(req, "claim", 6)) return fail("Too many attempts. Please wait a minute.", 429);
  const off = await noEmailYet();
  if (off) return off;
  const p = claimSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(firstError(p.error));
  const order = await getOrderByNo(p.data.orderNo);
  if (!order || !(await ownsOrder(order.orderNo))) return fail("We couldn't find this order on this device.", 403);
  if (order.pointsStatus !== "unclaimed") return fail("Points for this order were already saved or skipped.");
  if (await findCustomerByEmail(p.data.email)) return fail("You already have an account with this email. Sign in to add these points to it.", 409);
  const passwordHash = await bcrypt.hash(p.data.password, 10);
  try {
    const code = await createCode(p.data.email, "claim", { orderId: order.id, firstName: p.data.firstName, lastName: p.data.lastName, phone: order.phone, passwordHash });
    return sendCodeResponse(p.data.email, code, p.data.firstName, "claim", order.pointsEarned);
  } catch (e) {
    return fail(publicError(e, "Something went wrong. Please try again."), 429);
  }
}
