import { NextResponse } from "next/server";
import { createMessage } from "@/lib/queries";
import { firstError, messageSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(req, "messages", 5)) return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  const parsed = messageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  if (parsed.data.kind === "newsletter" && !/^(\+?92|0)?3\d{2}[-\s]?\d{7}$/.test((parsed.data.phone ?? "").replace(/\s/g, ""))) {
    return NextResponse.json({ error: "Please enter a valid WhatsApp number" }, { status: 400 });
  }
  await createMessage(parsed.data);
  return NextResponse.json({ ok: true });
}
