"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { S, formatPrice, waMsg } from "@/lib/catalog";
import { useStore } from "./StoreProvider";
import { Icon, WhatsAppIcon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

export type NavProduct = { slug: string; name: string; category: string; image: string; price: number };
export type HeaderAccount = { firstName: string; points: number } | null;

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Products" },
  { href: "/mens-vitality", label: "Men's Vitality" },
  { href: "/motherhood", label: "Motherhood" },
];

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="JD Dawaa Online home">
      <span className={`grid h-11 w-11 place-items-center rounded-full border font-display text-[17px] italic transition-colors ${light ? "border-ink-0/40 text-ink-0" : "border-gold-500/70 text-ink-800"}`}>
        JD
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[21px] tracking-[0.01em] ${light ? "text-ink-0" : "text-ink-800"}`}>JD Dawaa</span>
        <span className={`mt-1 hidden text-[11px] tracking-[0.14em] sm:block ${light ? "text-ink-0/60" : "text-ink-500"}`}>Herbal &amp; Unani remedies</span>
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

/** The signed-in customer, loaded in the browser so cached pages never contain someone's account. */
function useAccount(pathname: string): HeaderAccount {
  const [account, setAccount] = useState<HeaderAccount>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/account/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => live && setAccount(d.customer ? { firstName: d.customer.firstName, points: d.balance?.available ?? 0 } : null))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pathname]);
  return account;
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

export function Header() {
  const pathname = usePathname();
  const account = useAccount(pathname);
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 10);
    if (drawer) return;
    if (y > 320 && y > prev + 6) setHidden(true);
    else if (y < prev - 6) setHidden(false);
  });

  useEffect(() => {
    setDrawer(false);
    setSearch(false);
  }, [pathname]);
  // bring the header back when something is added, so the visitor sees the cart icon fill up
  const { bump } = useStore();
  useEffect(() => {
    if (bump) setHidden(false);
  }, [bump]);
  useEffect(() => {
    document.body.style.overflow = drawer || search ? "hidden" : "";
  }, [drawer, search]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : href === "/shop" ? pathname.startsWith("/shop") || pathname.startsWith("/product") : pathname.startsWith(href));
  const announcement = S().content.announcement;

  return (
    <>
      {announcement ? (
        <div className="tone-fixed bg-brand-500 text-ink-0/85">
          <p className="container-site py-2 text-center text-[12.5px] tracking-[0.04em]">{announcement}</p>
        </div>
      ) : null}
      <motion.header
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
        className={`sticky top-0 z-[200] transition-[background-color,box-shadow,backdrop-filter] duration-300 ${scrolled ? "bg-ink-50/85 shadow-[0_1px_0_var(--color-ink-200)] backdrop-blur-xl" : "bg-ink-50"}`}
      >
        <div className="container-site grid h-[84px] grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setDrawer(true)} className="-ml-2 grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100 lg:hidden" aria-label="Open menu">
              <Icon name="menu" size={22} />
            </button>
            <div className="hidden lg:block"><Logo /></div>
          </div>
          <div className="lg:hidden"><Logo /></div>
          <nav className="hidden lg:block" aria-label="Main">
            <ul className="flex items-center gap-10">
              {NAV.map((n) => {
                const on = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={on ? "page" : undefined} className={`group relative block py-2 text-[15px] tracking-[0.02em] transition-colors ${on ? "text-ink-800" : "text-ink-600 hover:text-ink-800"}`}>
                      {n.label}
                      <span className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold-500 transition-transform duration-500 ease-[var(--ease-enter)] ${on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center justify-end gap-0.5">
            <ThemeToggle />
            <button type="button" onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label="Search">
              <Icon name="search" size={20} />
            </button>
            <Link href={account ? "/account" : "/account/login"} className="hidden h-11 items-center gap-2 rounded-full px-3 hover:bg-ink-100 sm:flex" aria-label={account ? "My account" : "Sign in"}>
              <Icon name="user" size={20} />
              {account ? (
                <span className="hidden items-center gap-1 text-[13px] font-medium text-gold-700 xl:flex">
                  <Icon name="star" size={12} fill="currentColor" /> {account.points.toLocaleString("en-PK")}
                </span>
              ) : null}
            </Link>
            <CartButton />
          </div>
        </div>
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
              className="fixed inset-y-0 left-0 z-[310] flex w-[88%] max-w-sm flex-col bg-ink-50"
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
              <motion.ul className="flex-1 overflow-y-auto px-6 py-6" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}>
                {NAV.map((l) => (
                  <motion.li key={l.href} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0 } }}>
                    <Link href={l.href} className="block border-b border-ink-200 py-4 font-display text-[30px] text-ink-800">
                      {l.label}
                    </Link>
                  </motion.li>
                ))}
                <motion.li variants={{ h: { opacity: 0 }, s: { opacity: 1 } }} className="mt-8 space-y-4 text-ink-600">
                  <Link href={account ? "/account" : "/account/login"} className="flex items-center gap-3"><Icon name="user" size={18} /> {account ? `My account, ${account.points.toLocaleString("en-PK")} points` : "Sign in or create account"}</Link>
                  <Link href="/consult" className="flex items-center gap-3"><Icon name="leaf" size={18} /> Book a hakeem</Link>
                  <Link href="/track-order" className="flex items-center gap-3"><Icon name="truck" size={18} /> Track an order</Link>
                </motion.li>
              </motion.ul>
              <div className="p-6">
                <a href={waMsg("general")} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center justify-center gap-2 rounded-full bg-whatsapp font-medium text-whatsapp-ink">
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
