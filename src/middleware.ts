import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

/* ---------- languages: every store address starts with one (/en/shop, /ur/shop) ---------- */
type Known = Record<string, string[]>;
let langCache: { codes: string[]; def: string; pages: string[] | null; known: Known; at: number } | null = null;
async function languages(origin: string) {
  if (langCache && Date.now() - langCache.at < 30_000) return langCache;
  try {
    const r = await fetch(`${origin}/api/i18n`, { cache: "no-store" });
    const j = (await r.json()) as { codes: string[]; default: string; pages?: string[]; known?: Known };
    langCache = { codes: j.codes, def: j.default, pages: j.pages ?? null, known: j.known ?? {}, at: Date.now() };
  } catch {
    langCache = langCache ?? { codes: ["en"], def: "en", pages: null, known: {}, at: 0 };
  }
  return langCache;
}

/** True when a store address can't exist: unknown page, or a product, article, remedy or category that isn't there (or is hidden). */
function missing(path: string[], pages: string[] | null, known: Known) {
  if (!pages) return false; // list not loaded: let the page decide
  const [section = "", item] = path;
  if (!pages.includes(section)) return true;
  if (item && known[section] && path.length === 2) return !known[section].includes(decodeURIComponent(item));
  return false;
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

  const { codes, def, pages, known } = await languages(req.nextUrl.origin);
  const first = pathname.split("/")[1];
  if (codes.includes(first)) {
    // pages already know how to show "not found"; this makes the answer a real 404 for browsers and Google
    const res = missing(pathname.split("/").slice(2).filter(Boolean), pages, known) ? NextResponse.rewrite(req.nextUrl, { status: 404 }) : NextResponse.next();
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
