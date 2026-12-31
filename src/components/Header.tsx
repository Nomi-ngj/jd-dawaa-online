"use client";

import Link from "./Link";
import { GlassRim } from "./GlassRim";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { S, comingSoon, formatPrice, waLink } from "@/lib/catalog";
import { useI18n, useT } from "./I18nProvider";
import { useLangRouter } from "./useLangRouter";
import { LanguageSwitch } from "./LanguageSwitch";
import { useStore } from "./StoreProvider";
import { Icon, WhatsAppIcon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

export type NavProduct = { slug: string; name: string; category: string; image: string; price: number; soon?: boolean };
export type HeaderAccount = { firstName: string; points: number } | null;

const NAV = [
  { href: "/", label: "nav_home" },
  { href: "/shop", label: "nav_products" },
  { href: "/mens-vitality", label: "nav_mens_vitality" },
  { href: "/motherhood", label: "nav_motherhood" },
];

export function Logo({ light, compact }: { light?: boolean; compact?: boolean }) {
  const t = useT();
  return (
    <Link href="/" className="group flex items-center gap-2 sm:gap-3">
      <span aria-hidden className={`grid place-items-center rounded-full border transition-[width,height] duration-300 ${compact ? "h-9 w-9" : "h-11 w-11"} font-display text-[17px] italic transition-colors ${light ? "border-ink-0/40 text-ink-0" : "border-gold-500/70 text-ink-800"}`}>
        {S().brand.initials}
      </span>
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap font-display text-[18px] tracking-[0.01em] sm:text-[21px] ${light ? "text-ink-0" : "text-ink-800"}`}>{t("brand_short")}</span>
        <span className={`mt-1 hidden overflow-hidden text-[11px] tracking-[0.14em] transition-[max-height,opacity] duration-300 sm:block ${compact ? "max-h-0 opacity-0" : "max-h-4 opacity-100"} ${light ? "text-ink-0/60" : "text-ink-500"}`}>{t("logo_tagline")}</span>
      </span>
      <span className="sr-only">{t("nav_home")}</span>
    </Link>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useLangRouter();
  const { t, lang } = useI18n();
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
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}&lang=${lang}`, { signal: ctl.signal })
        .then((r) => r.json())
        .then((d) => setResults(d.products ?? []))
        .catch(() => {});
    }, 160);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q, lang]);
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div className="fixed inset-0 z-[290] bg-ink-900/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label={t("search")}
            className="fixed inset-x-0 top-0 z-[300] bg-ink-0 pb-10 pt-6 shadow-[var(--shadow-lift)]"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%", transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="container-site">
              <div className="flex justify-end">
                <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label={t("close_search")}>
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
                <label htmlFor="site-search" className="sr-only">{t("search_products")}</label>
                <div className="flex items-center gap-4 border-b-2 border-ink-800 pb-4">
                  <Icon name="search" size={28} className="text-ink-500" />
                  <input id="site-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search_placeholder")} className="w-full bg-transparent font-display text-3xl tracking-[-0.02em] placeholder:text-ink-300 focus:outline-none md:text-5xl" />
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
                            <span className="text-ink-500">{comingSoon(p) ? t("coming_soon") : formatPrice(p.price)}</span>
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <span className="me-2 py-2 text-sm text-ink-500">{t("popular")}</span>
                      {t("popular_searches").split("\n").filter(Boolean).map((s) => (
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
  const t = useT();
  return (
    <button id="cart-icon" type="button" onClick={() => setCartOpen(true)} aria-label={t("open_cart_count", { count })} className="relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:bg-ink-100">
      <Icon name="cart" size={21} />
      <AnimatePresence>
        {hydrated && count > 0 ? (
          <motion.span
            key={bump}
            initial={{ scale: 0.6 }}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="absolute end-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-on-accent"
          >
            {count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

/** True on computers while the Liquid Glass theme is on: only there the header's rim bends the page behind it (too heavy for phones). */
function useGlass() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const look = () => setOn(root.hasAttribute("data-glass") && matchMedia("(pointer: fine) and (min-width: 1024px)").matches);
    look();
    const mo = new MutationObserver(look);
    mo.observe(root, { attributes: true, attributeFilter: ["data-glass"] });
    return () => mo.disconnect();
  }, []);
  return on;
}

export function Header() {
  const { t, path, dir } = useI18n();
  const pathname = path(usePathname());
  const off = dir === "rtl" ? "100%" : "-100%";
  const account = useAccount(pathname);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const glass = useGlass();
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);

  // The header always stays on screen (cart, search and menu within reach) and gets slimmer once the page scrolls.
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  useEffect(() => {
    setDrawer(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = drawer || search ? "hidden" : "";
  }, [drawer, search]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : href === "/shop" ? pathname.startsWith("/shop") || pathname.startsWith("/product") : pathname.startsWith(href));
  const announcement = t("announcement_bar");

  return (
    <>
      {announcement ? (
        <div className="tone-fixed bg-brand-500 text-ink-0/85">
          <p className="container-site text-balance py-1.5 text-center text-[12px] leading-snug tracking-[0.02em] sm:py-2 sm:text-[12.5px] sm:tracking-[0.04em]">{announcement}</p>
        </div>
      ) : null}
      <header
        className={`sticky top-0 z-[200] transition-[background-color,box-shadow,backdrop-filter] duration-300 ${scrolled ? "bg-ink-50/85 shadow-[0_1px_0_var(--color-ink-200)] backdrop-blur-xl" : "bg-ink-50"}`}
      >
        <div className={`header-bar container-site grid grid-cols-[1fr_auto_1fr] items-center gap-4 transition-[height] duration-300 ease-[var(--ease-standard)] ${scrolled ? "h-16" : "h-[84px]"}`}>
          {glass ? <GlassRim id="glass-header" radius={32} rim={20} strength={46} /> : null}
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setDrawer(true)} className="-ms-2 grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100 lg:hidden" aria-label={t("open_menu")}>
              <Icon name="menu" size={22} />
            </button>
            <div className="hidden lg:block"><Logo compact={scrolled} /></div>
          </div>
          <div className="lg:hidden"><Logo compact={scrolled} /></div>
          <nav className="hidden lg:block" aria-label={t("main_menu")}>
            <ul className="flex items-center gap-10">
              {NAV.map((n) => {
                const on = isActive(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} aria-current={on ? "page" : undefined} className={`group relative block py-2 text-[15px] tracking-[0.02em] transition-colors ${on ? "text-ink-800" : "text-ink-600 hover:text-ink-800"}`}>
                      {t(n.label)}
                      <span className={`absolute inset-x-0 -bottom-0.5 h-px origin-left rtl:origin-right bg-gold-500 transition-transform duration-500 ease-[var(--ease-enter)] ${on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center justify-end gap-0.5">
            {/* on phones these two live in the menu, so the header never runs off screen */}
            <div className="hidden items-center gap-0.5 sm:flex">
              <LanguageSwitch />
              <ThemeToggle />
            </div>
            <button type="button" onClick={() => setSearch(true)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label={t("search")}>
              <Icon name="search" size={20} />
            </button>
            <Link href={account ? "/account" : "/account/login"} className="hidden h-11 items-center gap-2 rounded-full px-3 hover:bg-ink-100 sm:flex" aria-label={account ? t("my_account") : t("sign_in")}>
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
      </header>

      <SearchOverlay open={search} onClose={() => setSearch(false)} />

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div className="fixed inset-0 z-[300] bg-ink-900/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside
              role="dialog"
              aria-label={t("menu")}
              className="fixed inset-y-0 start-0 z-[310] flex w-[88%] max-w-sm flex-col bg-ink-50"
              initial={{ x: off }}
              animate={{ x: 0 }}
              exit={{ x: off, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between px-6 py-5">
                <Logo />
                <button type="button" onClick={() => setDrawer(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100" aria-label={t("close_menu")}>
                  <Icon name="close" size={22} />
                </button>
              </div>
              <motion.ul className="flex-1 overflow-y-auto px-6 py-6" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}>
                {NAV.map((l) => (
                  <motion.li key={l.href} variants={{ h: { opacity: 0, x: dir === "rtl" ? 16 : -16 }, s: { opacity: 1, x: 0 } }}>
                    <Link href={l.href} className="block border-b border-ink-200 py-4 font-display text-[30px] text-ink-800">
                      {t(l.label)}
                    </Link>
                  </motion.li>
                ))}
                <motion.li variants={{ h: { opacity: 0 }, s: { opacity: 1 } }} className="mt-8 space-y-4 text-ink-600">
                  <Link href={account ? "/account" : "/account/login"} className="flex items-center gap-3"><Icon name="user" size={18} /> {account ? t("my_account_points", { points: account.points.toLocaleString("en-PK") }) : t("sign_in_or_create")}</Link>
                  <Link href="/consult" className="flex items-center gap-3"><Icon name="leaf" size={18} /> {t("book_a_hakeem")}</Link>
                  <Link href="/track-order" className="flex items-center gap-3"><Icon name="truck" size={18} /> {t("track_an_order")}</Link>
                  <div className="-ms-3 flex flex-wrap items-center gap-1 sm:hidden">
                    <LanguageSwitch />
                    <ThemeToggle inMenu />
                  </div>
                </motion.li>
              </motion.ul>
              <div className="p-6">
                <a href={waLink(t("whatsapp_general"))} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center justify-center gap-2 rounded-full bg-whatsapp font-medium text-whatsapp-ink">
                  <WhatsAppIcon /> {t("whatsapp")} {S().contact.phoneDisplay}
                </a>
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
