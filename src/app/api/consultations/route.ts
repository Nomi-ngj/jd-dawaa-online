import { NextResponse } from "next/server";
import { createConsultation } from "@/lib/queries";
import { consultSchema, firstError } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "consult", 5)) return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  const parsed = consultSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  await createConsultation(parsed.data);
  return NextResponse.json({ ok: true });
}
