import { startCustomerSession } from "@/lib/customer";
import { accountLimit } from "@/lib/ratelimit";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { currentCustomerId, findCustomerByEmail, getCustomer, setPassword, updateProfile } from "@/lib/customer";
import { fail } from "@/lib/account-api";

const schema = z.object({
  firstName: z.string().trim().min(1, "Please enter your first name").max(40),
  lastName: z.string().trim().max(40).default(""),
  phone: z.string().trim().max(20).default(""),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters").max(100).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  const id = await currentCustomerId();
  if (!id) return fail("Please sign in", 401);
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success) return fail(p.error.issues[0]?.message ?? "Invalid input");
  await updateProfile(id, { firstName: p.data.firstName, lastName: p.data.lastName, phone: p.data.phone || null });
  if (p.data.newPassword) {
    if (!accountLimit("profile-pass", String(id), 8, 15 * 60_000)) return fail("Too many attempts. Please wait a minute.", 429);
    const c = await getCustomer(id);
    const full = c ? await findCustomerByEmail(c.email) : null;
    if (!full || !p.data.currentPassword || !(await bcrypt.compare(p.data.currentPassword, full.passwordHash))) return fail("Current password is incorrect");
    await setPassword(id, await bcrypt.hash(p.data.newPassword, 10));
    await startCustomerSession(id); // this device stays signed in, others are signed out
  }
  return NextResponse.json({ ok: true });
}
