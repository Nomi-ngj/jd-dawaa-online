import { rememberDevice } from "@/lib/known-device";
import { publicError } from "@/lib/safe";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { claimOrderPoints, consumeCode, createCustomer, findCustomerByEmail, setPassword, startCustomerSession, addLedger } from "@/lib/customer";
import { fail } from "@/lib/account-api";
import { firstError, verifySchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

const WELCOME_BONUS: number = 0; // set e.g. 200 to give new members bonus points

export async function POST(req: Request) {
  if (!rateLimit(req, "verify", 12)) return fail("Too many attempts. Please wait a minute.", 429);
  const p = verifySchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(firstError(p.error));
  const { email, purpose, code, newPassword } = p.data;
  if (purpose === "reset" && !newPassword) return fail("Please choose a new password");
  let payload: Record<string, unknown>;
  try {
    payload = await consumeCode(email, purpose, code);
  } catch (e) {
    return fail(publicError(e, "Something went wrong. Please try again."));
  }

  if (purpose === "reset") {
    const c = await findCustomerByEmail(email);
    if (!c) return fail("Account not found");
    await setPassword(c.id, await bcrypt.hash(newPassword!, 10));
    await rememberDevice("customer", email); // proved by email: a locked account opens again on this device
    await startCustomerSession(c.id);
    return NextResponse.json({ ok: true });
  }

  if (await findCustomerByEmail(email)) return fail("An account with this email already exists. Please sign in.", 409);
  const id = await createCustomer({
    firstName: String(payload.firstName ?? ""),
    lastName: String(payload.lastName ?? ""),
    email,
    phone: payload.phone ? String(payload.phone) : null,
    passwordHash: String(payload.passwordHash),
  });
  if (WELCOME_BONUS) await addLedger({ customerId: id, points: WELCOME_BONUS, type: "bonus", status: "available", note: "Welcome bonus" });
  let points = 0;
  if (purpose === "claim" && payload.orderId) {
    try {
      points = await claimOrderPoints(Number(payload.orderId), id);
    } catch {
      /* order already claimed — account is still created */
    }
  }
  await rememberDevice("customer", email);
  await startCustomerSession(id);
  return NextResponse.json({ ok: true, points });
}
