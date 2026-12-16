import { NextResponse } from "next/server";
import { endCustomerSession } from "@/lib/customer";

export async function POST() {
  await endCustomerSession();
  return NextResponse.json({ ok: true });
}
