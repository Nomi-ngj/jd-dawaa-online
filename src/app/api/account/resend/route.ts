import { publicError } from "@/lib/safe";
import { z } from "zod";
import { reissueCode } from "@/lib/customer";
import { fail, noEmailYet, sendCodeResponse } from "@/lib/account-api";
import { rateLimit } from "@/lib/ratelimit";

const schema = z.object({ email: z.email(), purpose: z.enum(["register", "claim", "reset"]) });

export async function POST(req: Request) {
  if (!rateLimit(req, "resend", 4)) return fail("Please wait a minute before asking for another code.", 429);
  const off = await noEmailYet();
  if (off) return off;
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Invalid request");
  try {
    const { code, payload } = await reissueCode(p.data.email, p.data.purpose);
    return sendCodeResponse(p.data.email, code, String(payload.firstName ?? "there"), p.data.purpose);
  } catch (e) {
    return fail(publicError(e, "Something went wrong. Please try again."), 429);
  }
}
