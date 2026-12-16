import { NextResponse } from "next/server";
import { z } from "zod";
import { createCode, findCustomerByEmail } from "@/lib/customer";
import { fail, sendCodeResponse } from "@/lib/account-api";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "forgot", 4)) return fail("Please wait a minute before trying again.", 429);
  const p = z.object({ email: z.email() }).safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Please enter a valid email");
  const c = await findCustomerByEmail(p.data.email);
  // Don't reveal whether an account exists
  if (!c) return NextResponse.json({ ok: true, email: p.data.email.toLowerCase() });
  try {
    const code = await createCode(c.email, "reset", { firstName: c.firstName });
    return sendCodeResponse(c.email, code, c.firstName, "reset");
  } catch (e) {
    return fail((e as Error).message, 429);
  }
}
