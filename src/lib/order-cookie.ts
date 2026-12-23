import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sessionKey } from "./secrets";

/*
 * Remembers which order this browser placed, so it can open the confirmation page and send a payment
 * screenshot. The value is signed: knowing an order number isn't enough to open somebody else's order.
 */
const NAME = "jd_order";
const sign = async (no: string) => createHmac("sha256", await sessionKey()).update(`order:${no}`).digest("hex");

export async function orderCookie(orderNo: string) {
  return { name: NAME, value: `${orderNo}.${await sign(orderNo)}`, httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30, secure: process.env.NODE_ENV === "production" } as const;
}

export async function ownsOrder(orderNo: string) {
  const v = (await cookies()).get(NAME)?.value ?? "";
  const want = Buffer.from(`${orderNo}.${await sign(orderNo)}`);
  const got = Buffer.from(v);
  return got.length === want.length && timingSafeEqual(got, want);
}
