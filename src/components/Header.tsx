"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, FREE_DELIVERY_THRESHOLD, WHATSAPP_DISPLAY, formatPrice, waLink } from "@/lib/catalog";
import { useStore } from "./StoreProvider";
import { Icon, WhatsAppIcon } from "./Icon";

export type NavProduct = { slug: string; name: string; category: string; image: string; price: number };

const MAIN_NAV = [
  { href: "/shop", label: "Shop", mega: true },
  { href: "/shop/hair-care", label: "Hair Care" },
  { href: "/shop/syrups", label: "Syrups" },
  { href: "/mens-vitality", label: "Men's Vitality" },
  { href: "/shop/bundles", label: "Bundles" },
  { href: "/concern/hair-fall", label: "Remedies" },
  { href: "/consult", label: "Consult a Hakeem" },
  { href: "/blog", label: "Herbal Wisdom" },
];

function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2.5 ${className}`} aria-label="JD Dawaa Online home">
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-brand-500 font-display text-lg font-bold text-white shadow-[var(--shadow-soft)]">
        JD
        <span className="absolute -right-1 -top-1.5 text-herb-500">
          <Icon name="leaf" size={16} strokeWidth={2.2} fill="currentColor" />
        </span>
      </span>
      <span className="leading-none">
        <span className="block font-display text-[19px] font-bold text-ink-800">JD Dawaa</span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-herb-500">Online</span>
      </span>
    </Link>
  );
}

function SearchBox({ onDone, autoFocus }: { onDone?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [results, setResults] = useState<NavProduct[]>([]);
  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d) => setResults(d.products ?? []))
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q]);
  const open = focused;
  return (
    <form
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        router.push(`/search?q=${encodeURIComponent(q.trim())}`);
        setFocused(false);
        onDone?.();
      }}
    >
      <motion.div animate={{ scale: focused ? 1.01 : 1 }} transition={{ duration: 0.2 }} className="relative">
        <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search oils, syrups, remedies..."
          aria-label="Search products"
          className="h-11 w-full rounded-full border border-ink-200 bg-ink-25 pl-11 pr-4 text-[15px] transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-400 focus:border-herb-400 focus:bg-white focus:shadow-[0_0_0_3px_var(--color-herb-50)] focus:outline-none"
        />
      </motion.div>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-[210] overflow-hidden rounded-2xl border border-ink-200 bg-white p-2 shadow-[var(--shadow-lift)]"
          >
            {results.length ? (
              <ul>
                {results.slice(0, 6).map((p, i) => (
                  <motion.li key={p.slug} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <Link href={`/product/${p.slug}`} onClick={() => onDone?.()} className="flex items-center gap-3 rounded-xl p-2 hover:bg-ink-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                      <span className="flex-1 text-sm font-medium text-ink-800">{p.name}</span>
                      <span className="text-sm font-semibold text-brand-500">{formatPrice(p.price)}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            ) : (
              <div className="p-3">
                <p className="text-overline mb-2 text-ink-400">Popular searches</p>
                <div className="flex flex-wrap gap-2">
                  {["Almond oil", "Amla", "Castor", "Pain relief", "Rose oil", "Bundle"].map((s) => (
                    <button key={s} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ(s)} className="rounded-full bg-ink-100 px-3 py-1.5 text-sm text-ink-700 hover:bg-herb-50 hover:text-herb-600">
                      {s}
                    </button>
                  ))}
                </div>
                <p className="text-overline mb-2 mt-4 text-ink-400">Categories</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <Link key={c.slug} href={c.slug === "mens-vitality" ? "/mens-vitality" : `/shop/${c.slug}`} onClick={() => onDone?.()} className="rounded-full border border-ink-200 px-3 py-1.5 text-sm text-ink-700 hover:border-herb-300">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </form>
  );
}

function CartButton() {
  const { count, setCartOpen, bump, hydrated } = useStore();
  return (
    <button id="cart-icon" type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-full text-ink-800 transition-colors hover:bg-ink-100">
      <Icon name="cart" size={22} />
      <AnimatePresence>
        {hydrated && count > 0 ? (
          <motion.span
            key={bump}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white"
          >
            {count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

export type HeaderAccount = { firstName: string; points: number } | null;

export function Header({ products, account }: { products: NavProduct[]; account: HeaderAccount }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const megaTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { wishlist, hydrated } = useStore();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    if (mega || drawer) return;
    setHidden(y > 240 && y > prev + 4 ? true : y < prev - 4 ? false : hidden);
  });

  useEffect(() => {
    setMega(false);
    setDrawer(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const openMega = () => {
    if (megaTimer.current) clearTimeout(megaTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    megaTimer.current = setTimeout(() => setMega(false), 120);
  };

  const oils = products.filter((p) => p.category === "herbal-oils");
  const hair = products.filter((p) => p.category === "hair-care");
  const other = products.filter((p) => p.category === "syrups" || p.category === "bundles");

  const activeIdx = MAIN_NAV.findIndex((n) => (n.href === "/shop" ? pathname === "/shop" || pathname.startsWith("/shop/herbal-oils") : pathname.startsWith(n.href)));

  return (
    <>
      <div className="bg-herb-500 text-white">
        <div className="container-site flex min-h-9 items-center justify-center py-1.5 text-center text-[13px] font-medium">
          Free delivery on orders above {formatPrice(FREE_DELIVERY_THRESHOLD)} • Cash on Delivery all over Pakistan
        </div>
      </div>
      <motion.header
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        className={`sticky top-0 z-[200] border-b bg-white/95 backdrop-blur-md transition-[box-shadow,border-color] duration-200 ${scrolled ? "border-ink-200 shadow-[var(--shadow-soft)]" : "border-transparent"}`}
        onMouseLeave={closeMega}
      >
        <div className={`container-site flex items-center gap-3 transition-[padding] duration-200 md:gap-6 ${scrolled ? "py-2" : "py-3"}`}>
          <button type="button" onClick={() => setDrawer(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100 lg:hidden" aria-label="Open menu">
            <Icon name="menu" size={22} />
          </button>
          <Logo />
          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <a href={waLink("Assalam o Alaikum, I have a question about JD products.")} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-100 xl:flex">
              <span className="text-whatsapp">
                <WhatsAppIcon size={20} />
              </span>
              {WHATSAPP_DISPLAY}
            </a>
            <Link href="/track-order" className="hidden h-11 w-11 place-items-center rounded-full hover:bg-ink-100 sm:grid" aria-label="Track order">
              <Icon name="truck" size={22} />
            </Link>
            <Link href={account ? "/account" : "/account/login"} className="hidden h-11 items-center gap-2 rounded-full px-2.5 hover:bg-ink-100 sm:flex" aria-label={account ? "My account" : "Sign in"}>
              <Icon name="user" size={22} />
              {account ? (
                <span className="hidden flex-col leading-tight lg:flex">
                  <span className="text-xs text-ink-500">Hi, {account.firstName}</span>
                  <span className="flex items-center gap-1 text-[13px] font-semibold text-gold-700"><Icon name="star" size={12} fill="currentColor" /> {account.points.toLocaleString("en-PK")} pts</span>
                </span>
              ) : (
                <span className="hidden text-sm font-medium lg:inline">Sign in</span>
              )}
            </Link>
            <Link href="/wishlist" className="relative hidden h-11 w-11 place-items-center rounded-full hover:bg-ink-100 sm:grid" aria-label="Wishlist">
              <Icon name="heart" size={22} />
              {hydrated && wishlist.length ? <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500" /> : null}
            </Link>
            <CartButton />
          </div>
        </div>
        <div className="container-site pb-3 md:hidden">
          <SearchBox />
        </div>
        {/* Desktop nav */}
        <nav className="hidden border-t border-ink-100 lg:block" aria-label="Main">
          <ul className="container-site relative flex items-center gap-1" onMouseLeave={() => setHoverIdx(null)}>
            {MAIN_NAV.map((n, i) => {
              const isActive = i === activeIdx;
              const showLine = hoverIdx === null ? isActive : hoverIdx === i;
              return (
                <li key={n.href} className="relative" onMouseEnter={() => { setHoverIdx(i); if (n.mega) openMega(); else closeMega(); }}>
                  <Link
                    href={n.href}
                    className={`relative flex items-center gap-1 px-3 py-3 text-[15px] font-medium transition-colors ${isActive ? "text-ink-800" : "text-ink-600 hover:text-ink-800"} ${n.href === "/mens-vitality" ? "" : ""}`}
                    onFocus={() => n.mega && openMega()}
                  >
                    {n.label}
                    {n.mega ? <Icon name="chevronDown" size={16} className={`transition-transform duration-200 ${mega ? "rotate-180" : ""}`} /> : null}
                    {showLine ? <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-500" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        {/* Mega menu */}
        <AnimatePresence>
          {mega ? (
            <motion.div
              onMouseEnter={openMega}
              onMouseLeave={closeMega}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-full hidden border-t border-ink-100 bg-white shadow-[var(--shadow-lift)] lg:block"
            >
              <div className="container-site grid grid-cols-[1fr_1fr_1fr_1.2fr] gap-8 py-8">
                {[
                  { title: "Herbal Oils", href: "/shop/herbal-oils", items: oils },
                  { title: "Hair Care", href: "/shop/hair-care", items: hair },
                  { title: "Syrups & Bundles", href: "/shop", items: other },
                ].map((col, ci) => (
                  <motion.div key={col.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * ci, duration: 0.25 }}>
                    <Link href={col.href} className="text-overline mb-3 block text-herb-500 hover:text-herb-600">
                      {col.title}
                    </Link>
                    <ul className="space-y-1.5">
                      {col.items.slice(0, 9).map((p) => (
                        <li key={p.slug}>
                          <Link href={`/product/${p.slug}`} className="link-underline text-[15px] text-ink-700 hover:text-ink-800">
                            {p.name.replace(/^JD /, "")}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ))}
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.3 }}>
                  <Link href="/product/pure-oils-collection" className="group relative block overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/jd-hero-oils-lineup.jpg" alt="Pure oils collection" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 to-transparent" />
                    <div className="absolute bottom-0 p-5 text-white">
                      <p className="text-overline text-gold-300">Bundle offer</p>
                      <p className="font-display text-xl font-semibold">The Complete Pure Oils Collection</p>
                      <p className="mt-1 text-sm text-ink-100">Save 13% on our four essentials</p>
                    </div>
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div className="fixed inset-0 z-[300] bg-ink-900/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              role="dialog"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-[310] flex w-[86%] max-w-sm flex-col bg-white shadow-[var(--shadow-lift)]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%", transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between border-b border-ink-100 p-4">
                <Logo />
                <button type="button" onClick={() => setDrawer(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label="Close menu">
                  <Icon name="close" size={22} />
                </button>
              </div>
              <motion.ul className="flex-1 overflow-y-auto p-4" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } }}>
                {[{ href: "/shop", label: "Shop All" }, ...CATEGORIES.map((c) => ({ href: c.slug === "mens-vitality" ? "/mens-vitality" : `/shop/${c.slug}`, label: c.name })), { href: "/concern/hair-fall", label: "Remedies by Concern" }, { href: "/consult", label: "Consult a Hakeem" }, { href: "/blog", label: "Herbal Wisdom" }, { href: "/about", label: "About Us" }, account ? { href: "/account", label: `My Account • ${account.points.toLocaleString("en-PK")} pts` } : { href: "/account/login", label: "Sign in / Register" }, { href: "/track-order", label: "Track Order" }, { href: "/wishlist", label: "Wishlist" }, { href: "/contact", label: "Contact" }].map((l) => (
                  <motion.li key={l.href + l.label} variants={{ h: { opacity: 0, x: -12 }, s: { opacity: 1, x: 0 } }}>
                    <Link href={l.href} className="flex items-center justify-between rounded-xl px-3 py-3 text-[16px] font-medium text-ink-800 hover:bg-ink-50">
                      {l.label}
                      <Icon name="chevronRight" size={18} className="text-ink-400" />
                    </Link>
                  </motion.li>
                ))}
              </motion.ul>
              <div className="border-t border-ink-100 p-4">
                <a href={waLink("Assalam o Alaikum, I have a question.")} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-whatsapp-ink">
                  <WhatsAppIcon /> WhatsApp {WHATSAPP_DISPLAY}
                </a>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

export { Logo };
