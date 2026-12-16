import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { findCustomerByEmail, startCustomerSession } from "@/lib/customer";
import { fail } from "@/lib/account-api";
import { rateLimit } from "@/lib/ratelimit";

const schema = z.object({ email: z.string().trim().min(3), password: z.string().min(1) });

export async function POST(req: Request) {
  if (!rateLimit(req, "login", 10)) return fail("Too many attempts. Please wait a minute.", 429);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Enter your email and password");
  const c = await findCustomerByEmail(p.data.email);
  if (!c || !(await bcrypt.compare(p.data.password, c.passwordHash))) return fail("Incorrect email or password.", 401);
  await startCustomerSession(c.id);
  return NextResponse.json({ ok: true, firstName: c.firstName });
}
