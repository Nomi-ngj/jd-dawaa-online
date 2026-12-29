import { tooBig } from "@/lib/safe";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/ratelimit";
import { MAX_PROOF, saveProof } from "@/lib/payment-proof";

/** A customer's payment screenshot, before or after the order is placed. Returns a private id. */
export async function POST(req: Request) {
  // phones on one mobile network share an address, and checkout needs the upload: keep this roomy
  if (!rateLimit(req, "proof", 20, 10 * 60_000)) return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  if (tooBig(req, MAX_PROOF)) return NextResponse.json({ error: "The picture is larger than 5 MB." }, { status: 413 });
  const form = await req.formData().catch(() => null);
  const f = form?.get("file");
  if (!(f instanceof File) || !f.size) return NextResponse.json({ error: "Please upload a picture (JPG, PNG or WebP)." }, { status: 400 });
  const r = await saveProof(f);
  return "error" in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json(r);
}
