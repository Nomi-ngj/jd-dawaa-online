import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getDefaultLang, getDict, getLanguages, getTexts } from "@/lib/i18n/server";
import { allEntries } from "@/lib/i18n/registry";

// Download a language as JSON: { "key": "text" }. ?lang=template gives every key with empty values,
// &missing=1 gives only the keys that language hasn't translated yet.
export async function GET(req: Request) {
  if (!(await verifySession((await cookies()).get(SESSION_COOKIE)?.value))) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const lang = url.searchParams.get("lang") ?? "en";
  const missing = url.searchParams.get("missing") === "1";
  const entries = await allEntries();
  let out: Record<string, string>;
  if (lang === "template") {
    out = Object.fromEntries(entries.map((e) => [e.key, ""]));
  } else {
    if (!(await getLanguages()).some((l) => l.code === lang)) return new Response("Unknown language", { status: 404 });
    const def = await getDefaultLang();
    const own = await getTexts(lang);
    const full = (await getDict(lang)).all;
    out = {};
    for (const e of entries) {
      const v = def?.code === lang ? full[e.key] : own[e.key] ?? "";
      if (missing && v) continue;
      out[e.key] = v;
    }
  }
  const name = `jd-dawaa-${lang}${missing ? "-missing" : ""}.json`;
  return new Response(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
}
