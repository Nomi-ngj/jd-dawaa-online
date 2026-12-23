import { tooBig } from "@/lib/safe";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

/** Admin picture upload for settings and content (product pictures upload with their form). */
export async function POST(req: Request) {
  if (!(await verifySession((await cookies()).get(SESSION_COOKIE)?.value))) return NextResponse.json({ error: "Please sign in again" }, { status: 401 });
  if (tooBig(req, 5 * 1024 * 1024)) return NextResponse.json({ error: "The picture is larger than 5 MB" }, { status: 413 });
  const form = await req.formData().catch(() => null);
  const f = form?.get("file");
  if (!(f instanceof File) || !f.size) return NextResponse.json({ error: "Choose a picture" }, { status: 400 });
  const r = await saveImage(f, String(form?.get("name") || f.name.replace(/\.\w+$/, "")));
  return "error" in r ? NextResponse.json(r, { status: 400 }) : NextResponse.json(r);
}
