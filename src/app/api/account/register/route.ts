import { publicError } from "@/lib/safe";
import bcrypt from "bcryptjs";
import { createCode, findCustomerByEmail } from "@/lib/customer";
import { fail, noEmailYet, sendCodeResponse } from "@/lib/account-api";
import { firstError, registerSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "register", 6)) return fail("Too many attempts. Please wait a minute.", 429);
  const off = await noEmailYet();
  if (off) return off;
  const p = registerSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(firstError(p.error));
  if (await findCustomerByEmail(p.data.email)) return fail("An account with this email already exists. Please sign in instead.");
  const passwordHash = await bcrypt.hash(p.data.password, 10);
  try {
    const code = await createCode(p.data.email, "register", { firstName: p.data.firstName, lastName: p.data.lastName, phone: p.data.phone, passwordHash });
    return sendCodeResponse(p.data.email, code, p.data.firstName, "register");
  } catch (e) {
    return fail(publicError(e, "Something went wrong. Please try again."), 429);
  }
}
