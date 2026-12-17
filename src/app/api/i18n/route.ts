import { NextResponse } from "next/server";
import { getDefaultLang, getLiveLanguages } from "@/lib/i18n/server";

// Used by the middleware to know which first parts of an address are languages.
export async function GET() {
  const live = await getLiveLanguages();
  const def = await getDefaultLang();
  return NextResponse.json({ codes: live.map((l) => l.code), default: def?.code ?? "en" }, { headers: { "Cache-Control": "no-store" } });
}
