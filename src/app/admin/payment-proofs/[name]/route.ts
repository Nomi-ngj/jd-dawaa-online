import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { readProof } from "@/lib/payment-proof";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** A customer's payment screenshot, for signed-in admins only. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  if (!(await verifySession((await cookies()).get(SESSION_COOKIE)?.value))) return new Response("Not found", { status: 404 });
  const { name } = await params;
  const buf = await readProof(name);
  if (!buf) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": TYPES[name.split(".").pop()!] ?? "application/octet-stream", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
