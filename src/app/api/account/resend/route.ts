import { z } from "zod";
import { reissueCode } from "@/lib/customer";
import { fail, sendCodeResponse } from "@/lib/account-api";
import { rateLimit } from "@/lib/ratelimit";

const schema = z.object({ email: z.email(), purpose: z.enum(["register", "claim", "reset"]) });

export async function POST(req: Request) {
  if (!rateLimit(req, "resend", 4)) return fail("Please wait a minute before asking for another code.", 429);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail("Invalid request");
  try {
    const { code, payload } = await reissueCode(p.data.email, p.data.purpose);
    return sendCodeResponse(p.data.email, code, String(payload.firstName ?? "there"), p.data.purpose);
  } catch (e) {
    return fail((e as Error).message, 429);
  }
}
