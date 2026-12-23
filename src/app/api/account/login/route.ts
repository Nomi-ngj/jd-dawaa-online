import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findCustomerByEmail, startCustomerSession } from "@/lib/customer";
import { fail } from "@/lib/account-api";
import { mayTry, rememberDevice, wrongPassword } from "@/lib/known-device";
import { rateLimit } from "@/lib/ratelimit";

const DUMMY = "$2b$10$" + "DTqB.pThIuV.WofVcuGb5eu5kpKR5wqvY/x9LRbIhJQ9UeQPJXkMu";
const schema = z.object({ email: z.string().trim().min(3), password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  if (!rateLimit(req, "login", 10)) return fail("Too many attempts. Please wait a minute.", 429);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Enter your email and password");
  const who = p.data.email;
  if (!(await mayTry("customer", who))) return fail("Too many attempts. Please wait 15 minutes, or reset your password.", 429);
  const c = await findCustomerByEmail(p.data.email);
  // compared even for an unknown email, so the answer time doesn't reveal who has an account
  const right = await bcrypt.compare(p.data.password, c?.passwordHash ?? DUMMY);
  if (!c || !right) {
    await wrongPassword("customer", who);
    return fail("Incorrect email or password.", 401);
  }
  await rememberDevice("customer", who);
  await startCustomerSession(c.id);
  return NextResponse.json({ ok: true, firstName: c.firstName });
}
