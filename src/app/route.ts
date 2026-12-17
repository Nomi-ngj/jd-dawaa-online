import { cookies } from "next/headers";
import { getDefaultLang, getLiveLanguages } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

// "/" opens the visitor's last language, or the default language.
export async function GET(req: Request) {
  const live = await getLiveLanguages();
  const saved = (await cookies()).get("jd-lang")?.value;
  const code = live.some((l) => l.code === saved) ? saved : (await getDefaultLang())?.code ?? "en";
  const url = new URL(req.url);
  return new Response(null, { status: 307, headers: { Location: `/${code}${url.search}` } });
}
