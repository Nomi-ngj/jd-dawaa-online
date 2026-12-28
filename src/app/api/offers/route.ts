import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/ratelimit";
import { addSubscriber } from "@/lib/subscribers";
import { firstError, offersSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!rateLimit(req, "offers", 5)) return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  const parsed = offersSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  await addSubscriber({ ...parsed.data, source: "footer" });
  return NextResponse.json({ ok: true }); // same answer for new and known emails
}
