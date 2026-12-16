import { NextResponse } from "next/server";
import { currentCustomer, getBalance } from "@/lib/customer";

export async function GET() {
  const c = await currentCustomer();
  if (!c) return NextResponse.json({ customer: null });
  return NextResponse.json({ customer: { firstName: c.firstName, lastName: c.lastName, email: c.email, phone: c.phone }, balance: await getBalance(c.id) });
}
