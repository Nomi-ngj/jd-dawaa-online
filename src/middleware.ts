import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/* ---------- languages: every store address starts with one (/en/shop, /ur/shop) ---------- */
let langCache: { codes: string[]; def: string; at: number } | null = null;
async function languages(origin: string) {
  if (langCache && Date.now() - langCache.at < 30_000) return langCache;
  try {
    const r = await fetch(`${origin}/api/i18n`, { cache: "no-store" });
    const j = (await r.json()) as { codes: string[]; default: string };
    langCache = { codes: j.codes, def: j.default, at: Date.now() };
  } catch {
    langCache = langCache ?? { codes: ["en"], def: "en", at: 0 };
  }
  return langCache;
}

async function adminGuard(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) return adminGuard(req);
  if (pathname === "/") return NextResponse.next(); // app/route.ts picks the language

  const { codes, def } = await languages(req.nextUrl.origin);
  const first = pathname.split("/")[1];
  if (codes.includes(first)) {
    const res = NextResponse.next();
    // remember the language, so "/" and old links open it next time
    if (req.cookies.get("jd-lang")?.value !== first) res.cookies.set("jd-lang", first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }
  // an address without a language (old links, typed addresses): open it in the visitor's language
  const saved = req.cookies.get("jd-lang")?.value;
  const lang = saved && codes.includes(saved) ? saved : def;
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api(?!/admin)|_next|images|uploads|favicon\\.ico|icon\\.svg|apple-icon\\.png|robots\\.txt|sitemap\\.xml|.*\\.[a-z0-9]+$).*)"],
};
