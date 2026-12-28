import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { loadProxyMode } from "@/lib/secrets";

/* ---------- languages: every store address starts with one (/en/shop, /ur/shop) ---------- */
type Known = Record<string, string[]>;
let langCache: { codes: string[]; def: string; pages: string[] | null; known: Known; at: number } | null = null;
/** The shop asks itself for the list. Behind https on a server the public address can't be used for that: this process speaks plain http on its own port. */
const self = (req: NextRequest) => (process.env.PORT ? `http://localhost:${process.env.PORT}` : req.nextUrl.origin);

/** Sends the visitor to another page on the address they are using (behind a server's https front, Next only knows "localhost"). */
function sendTo(req: NextRequest, pathname: string, params: Record<string, string> = {}, status = 307) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https" ? "https" : req.headers.get("x-forwarded-proto") ? "http" : req.nextUrl.protocol.replace(":", "");
  const url = new URL(`${proto}://${host}`);
  url.pathname = pathname;
  url.search = req.nextUrl.search;
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return NextResponse.redirect(url, status);
}

async function languages(origin: string, maxAge = 30_000) {
  if (langCache && Date.now() - langCache.at < maxAge) return langCache;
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
    return sendTo(req, "/admin/login", { next: pathname });
  }
  return NextResponse.next();
}

/** True for a request that changes something and comes from another website (cross-site request forgery). */
function foreign(req: NextRequest) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return false;
  if (req.headers.get("sec-fetch-site") === "cross-site") return true;
  const origin = req.headers.get("origin");
  if (!origin) return false; // not a browser form/fetch from another site
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  await loadProxyMode().catch(() => undefined); // read again at most every 30 s
  if (pathname.startsWith("/api/") && foreign(req)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) return adminGuard(req);
  if (pathname.startsWith("/api/")) return NextResponse.next();
  if (pathname === "/") return NextResponse.next(); // app/route.ts picks the language

  const { codes, def } = await languages(self(req));
  const first = pathname.split("/")[1];
  if (codes.includes(first)) {
    // pages already know how to show "not found"; this makes the answer a real 404 for browsers and Google.
    // Something just added in admin may not be in the list yet: before saying 404, re-read a list older than 2 s.
    const parts = pathname.split("/").slice(2).filter(Boolean);
    let gone = missing(parts, langCache?.pages ?? null, langCache?.known ?? {});
    if (gone) {
      const fresh = await languages(self(req), 2_000);
      gone = missing(parts, fresh.pages, fresh.known);
    }
    const res = gone ? NextResponse.rewrite(req.nextUrl, { status: 404 }) : NextResponse.next();
    // remember the language, so "/" and old links open it next time
    if (req.cookies.get("jd-lang")?.value !== first) res.cookies.set("jd-lang", first, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }
  // an address without a language (old links, typed addresses): open it in the visitor's language
  const saved = req.cookies.get("jd-lang")?.value;
  const lang = saved && codes.includes(saved) ? saved : def;
  return sendTo(req, `/${lang}${pathname}`, {}, 308);
}

export const config = {
  // Node.js runtime: admin cookies are checked against the session key and sign-outs kept in the database
  runtime: "nodejs",
  // admin and API addresses are always checked, even ones that look like a file (/admin/orders/5.0)
  matcher: ["/admin", "/admin/:path*", "/api/:path*", "/((?!_next|images|uploads|favicon\\.ico|icon\\.svg|apple-icon\\.png|robots\\.txt|sitemap\\.xml|.*\\.[a-z0-9]+$).*)"],
};
