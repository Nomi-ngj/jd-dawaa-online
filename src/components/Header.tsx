"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CONCERNS, S, formatPrice, waLink, categoryHref } from "@/lib/catalog";
import { useStore } from "./StoreProvider";
import { Icon, WhatsAppIcon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

export type NavProduct = { slug: string; name: string; category: string; image: string; price: number };
export type HeaderAccount = { firstName: string; points: number } | null;

const NAV = [
  { href: "/shop", label: "Shop", menu: "shop" as const },
  { href: "/concern/hair-fall", label: "Remedies", menu: "remedies" as const },
  { href: "/mens-vitality", label: "Men's Vitality" },
  { href: "/motherhood", label: "Motherhood" },
  { href: "/consult", label: "Ask a Hakeem" },
  { href: "/blog", label: "Journal" },
];

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="JD Dawaa Online home">
      <span className="relative grid h-10 w-10 place-items-center rounded-[12px] bg-brand-500 font-display text-[17px] text-ink-0">
        JD
        <span className="absolute -right-1 -top-1.5 text-gold-500">
          <Icon name="leaf" size={15} strokeWidth={2.2} fill="currentColor" />
        </span>
      </span>
      <span className={`font-display text-[20px] leading-none tracking-[-0.02em] ${light ? "text-ink-0" : "text-ink-800"}`}>
        JD Dawaa
      </span>
    </Link>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<NavProduct[]>([]);
  useEffect(() => {
    if (!open) setQ("");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d) => setResults(d.products ?? []))
        .catch(() => {});
    }, 160);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q]);
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div className="fixed inset-0 z-[290] bg-ink-900/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label="Search"
            className="fixed inset-x-0 top-0 z-[300] bg-ink-0 pb-10 pt-6 shadow-[var(--shadow-lift)]"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="container-site">
              <div className="flex justify-end">
                <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label="Close search">
                  <Icon name="close" size={22} />
                </button>
              </div>
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!q.trim()) return;
                  router.push(`/search?q=${encodeURIComponent(q.trim())}`);
                  onClose();
                }}
                className="mx-auto mt-2 max-w-3xl"
              >
                <label htmlFor="site-search" className="sr-only">Search products</label>
                <div className="flex items-center gap-4 border-b-2 border-ink-800 pb-4">
                  <Icon name="search" size={28} className="text-ink-500" />
                  <input id="site-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search almond oil, amla, syrups…" className="w-full bg-transparent font-display text-3xl tracking-[-0.02em] placeholder:text-ink-300 focus:outline-none md:text-5xl" />
                </div>
                <div className="mt-8 min-h-[120px]">
                  {results.length ? (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {results.slice(0, 6).map((p, i) => (
                        <motion.li key={p.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                          <Link href={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-4 rounded-2xl p-2 hover:bg-ink-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={p.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                            <span className="flex-1 font-medium">{p.name}</span>
                            <span className="text-ink-500">{formatPrice(p.price)}</span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <span className="mr-2 py-2 text-sm text-ink-500">Popular</span>
                      {["Almond oil", "Amla", "Castor oil", "Pain relief", "Rose oil", "Taramira"].map((s) => (
                        <button key={s} type="button" onClick={() => setQ(s)} className="rounded-full border border-ink-200 px-4 py-2 text-sm hover:border-ink-800">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

function CartButton() {
  const { count, setCartOpen, bump, hydrated } = useStore();
  return (
    <button id="cart-icon" type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-ink-100">
      <Icon name="cart" size={21} />
      <AnimatePresence>
        {hydrated && count > 0 ? (
          <motion.span
            key={bump}
            initial={{ scale: 0.6 }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-on-accent"
          >
            {count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

export function Header({ products, account }: { products: NavProduct[]; account: HeaderAccount }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<null | "shop" | "remedies">(null);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { wishlist, hydrated } = useStore();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 10);
    if (menu || drawer) return;
    if (y > 320 && y > prev + 6) setHidden(true);
    else if (y < prev - 6) setHidden(false);
  });

  useEffect(() => {
    setMenu(null);
    setDrawer(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawer || search ? "hidden" : "";
  }, [drawer, search]);

  const open = (m: "shop" | "remedies") => {
    if (timer.current) clearTimeout(timer.current);
    setMenu(m);
  };
  const close = () => {
    timer.current = setTimeout(() => setMenu(null), 140);
  };
  const activeIdx = NAV.findIndex((n) => (n.href === "/shop" ? pathname.startsWith("/shop") || pathname.startsWith("/product") : n.menu === "remedies" ? pathname.startsWith("/concern") : pathname.startsWith(n.href)));
  const announcement = S().content.announcement;

  return (
    <>
      {announcement ? (
        <div className="tone-fixed bg-ink-800 text-ink-0/85">
          <p className="container-site py-2.5 text-center text-[13px]">{announcement}</p>
        </div>
      ) : null}
      <motion.header
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
        className={`sticky top-0 z-[200] transition-[background-color,box-shadow,backdrop-filter] duration-300 ${scrolled || menu ? "bg-ink-0/85 shadow-[0_1px_0_var(--color-ink-200)] backdrop-blur-xl" : "bg-ink-50"}`}
        onMouseLeave={close}
      >
        <div className="container-site flex h-[76px] items-center gap-4">
          <button type="button" onClick={() => setDrawer(true)} className="-ml-2 grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100 lg:hidden" aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
          <Logo />
          <nav className="mx-auto hidden lg:block" aria-label="Main">
            <ul className="flex items-center gap-1" onMouseLeave={() => setHoverIdx(null)}>
              {NAV.map((n, i) => (
                <li key={n.href} onMouseEnter={() => { setHoverIdx(i); if (n.menu) open(n.menu); else close(); }}>
                  <Link href={n.href} className={`relative block rounded-full px-4 py-2 text-[15px] transition-colors ${i === activeIdx ? "text-ink-800" : "text-ink-500 hover:text-ink-800"}`}>
                    {(hoverIdx === null ? i === activeIdx : hoverIdx === i) ? (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink-100" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                    ) : null}
                    <span className="relative">{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
            <ThemeToggle />
            <button type="button" onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label="Search">
              <Icon name="search" size={21} />
            </button>
            <Link href={account ? "/account" : "/account/login"} className="hidden h-11 items-center gap-2 rounded-full px-3 hover:bg-ink-100 sm:flex" aria-label={account ? "My account" : "Sign in"}>
              <Icon name="user" size={21} />
              {account ? (
                <span className="hidden items-center gap-1 text-[13px] font-medium text-gold-700 xl:flex">
                  <Icon name="star" size={12} fill="currentColor" /> {account.points.toLocaleString("en-PK")}
                </span>
              ) : null}
            </Link>
            <Link href="/wishlist" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-ink-100 sm:grid" aria-label="Wishlist">
              <Icon name="heart" size={21} />
              {hydrated && wishlist.length ? <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-gold-500" /> : null}
            </Link>
            <CartButton />
          </div>
        </div>

        {/* Mega menus */}
        <AnimatePresence>
          {menu ? (
            <motion.div
              key={menu}
              onMouseEnter={() => open(menu)}
              onMouseLeave={close}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-full hidden bg-ink-0 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)] lg:block"
            >
              {menu === "shop" ? (
                <div className="container-site grid grid-cols-[1fr_1fr_1.3fr] gap-16 py-12">
                  <div>
                    <p className="mb-5 text-sm text-ink-500">Categories</p>
                    <ul className="space-y-3">
                      {[{ slug: "", name: "Everything" }, ...CATEGORIES].map((c, i) => (
                        <motion.li key={c.slug} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                          <Link href={(c.slug ? categoryHref(c.slug) : "/shop")} className="font-display text-2xl tracking-[-0.02em] text-ink-800 transition-colors hover:text-herb-600">
                            {c.name}
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-5 text-sm text-ink-500">Best-loved oils</p>
                    <ul className="space-y-2.5">
                      {products.filter((p) => p.category === "herbal-oils" || p.category === "hair-care").slice(0, 8).map((p) => (
                        <li key={p.slug}>
                          <Link href={`/product/${p.slug}`} className="link-underline text-[15px] text-ink-600 hover:text-ink-800">
                            {p.name.replace(/^JD /, "").replace(/ \(.*\)$/, "")}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link href="/product/pure-oils-collection" className="group relative block overflow-hidden rounded-[var(--radius-card)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/jd-hero-oils-lineup.jpg" alt="" className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/10 to-transparent" />
                    <div className="absolute bottom-0 p-6 text-ink-0">
                      <p className="font-display text-2xl tracking-[-0.02em]">The four essentials</p>
                      <p className="mt-1 text-sm text-ink-0/75">Almond, olive, coconut and castor — one set, 13% less</p>
                    </div>
                  </Link>
                </div>
              ) : (
                <div className="container-site grid grid-cols-[1fr_1.4fr] gap-16 py-12">
                  <div>
                    <p className="font-display text-3xl tracking-[-0.02em]">What would you like help with?</p>
                    <p className="mt-3 max-w-sm text-ink-500">Simple routines from Unani tradition, with the oils that go with them.</p>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
                    {CONCERNS.map((c, i) => (
                      <motion.li key={c.slug} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i }}>
                        <Link href={`/concern/${c.slug}`} className="group flex items-center justify-between border-b border-ink-100 py-4 text-lg text-ink-700 hover:text-ink-800">
                          {c.name}
                          <Icon name="arrowRight" size={18} className="-translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                        </Link>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.header>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div className="fixed inset-0 z-[300] bg-ink-900/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              role="dialog"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-[310] flex w-[88%] max-w-sm flex-col bg-ink-0"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%", transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between px-6 py-5">
                <Logo />
                <button type="button" onClick={() => setDrawer(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label="Close menu">
                  <Icon name="close" size={22} />
                </button>
              </div>
              <motion.ul className="flex-1 overflow-y-auto px-6 py-4" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } } }}>
                {[
                  { href: "/shop", label: "Shop all" },
                  ...CATEGORIES.map((c) => ({ href: (c.slug ? categoryHref(c.slug) : "/shop"), label: c.name })),
                  { href: "/concern/hair-fall", label: "Remedies" },
                  { href: "/consult", label: "Ask a Hakeem" },
                  { href: "/blog", label: "Journal" },
                ].map((l) => (
                  <motion.li key={l.href + l.label} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0 } }}>
                    <Link href={l.href} className="block py-3 font-display text-[26px] tracking-[-0.02em] text-ink-800">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li variants={{ h: { opacity: 0 }, s: { opacity: 1 } }} className="mt-6 space-y-3 border-t border-ink-100 pt-6 text-ink-600">
                  <Link href={account ? "/account" : "/account/login"} className="flex items-center gap-3"><Icon name="user" size={18} /> {account ? `My account — ${account.points.toLocaleString("en-PK")} points` : "Sign in or create account"}</Link>
                  <Link href="/track-order" className="flex items-center gap-3"><Icon name="truck" size={18} /> Track an order</Link>
                  <Link href="/wishlist" className="flex items-center gap-3"><Icon name="heart" size={18} /> Wishlist</Link>
                </motion.li>
              </motion.ul>
              <div className="p-6">
                <a href={waLink("Assalam o Alaikum, I have a question.")} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center justify-center gap-2 rounded-full bg-whatsapp font-medium text-whatsapp-ink">
                  <WhatsAppIcon /> WhatsApp {S().contact.phoneDisplay}
                </a>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
