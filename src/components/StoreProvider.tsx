"use client";

import { track } from "./Analytics";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { CartLine } from "@/lib/types";
import { S } from "@/lib/site-settings";
import { Icon } from "./Icon";

type Toast = { id: number; text: string; tone?: "success" | "info" | "error" };

type StoreCtx = {
  cart: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "qty">, qty?: number, from?: HTMLElement | null) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  remove: (slug: string, size: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  wishlist: string[];
  toggleWish: (slug: string) => boolean;
  toast: (text: string, tone?: Toast["tone"]) => void;
  bump: number;
  lastChanged: string | null;
  hydrated: boolean;
};

const Ctx = createContext<StoreCtx | null>(null);

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}

const CART_KEY = "jd_cart_v1";
const WISH_KEY = "jd_wish_v1";

function readLS<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

type Flyer = { id: number; src: string; from: DOMRect; to: DOMRect };

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bump, setBump] = useState(0);
  const [lastChanged, setLastChanged] = useState<string | null>(null);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const idRef = useRef(1);

  useEffect(() => {
    setCart(readLS(CART_KEY, []));
    setWishlist(readLS(WISH_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist, hydrated]);

  const toast = useCallback((text: string, tone: Toast["tone"] = "success") => {
    const id = idRef.current++;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // The cart opens by itself only for the first item, to show where it is.
  // After that, adding more just updates the cart icon, so people can keep shopping.
  const cartRef = useRef(cart);
  cartRef.current = cart;

  const add = useCallback<StoreCtx["add"]>((line, qty = 1, from) => {
    const firstItem = cartRef.current.length === 0;
    track("add", line.price * qty);
    setCart((c) => {
      const i = c.findIndex((x) => x.slug === line.slug && x.size === line.size);
      if (i >= 0) {
        const next = [...c];
        next[i] = { ...next[i], qty: Math.min(20, next[i].qty + qty) };
        return next;
      }
      return [...c, { ...line, qty }];
    });
    setLastChanged(line.slug + "|" + line.size);
    const target = document.getElementById("cart-icon");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from && target && !reduce) {
      const id = idRef.current++;
      setFlyers((f) => [...f, { id, src: line.image, from: from.getBoundingClientRect(), to: target.getBoundingClientRect() }]);
      setTimeout(() => {
        setFlyers((f) => f.filter((x) => x.id !== id));
        setBump((b) => b + 1);
        if (firstItem) setCartOpen(true);
      }, 650);
    } else {
      setBump((b) => b + 1);
      if (firstItem) setCartOpen(true);
    }
  }, []);

  const setQty = useCallback((slug: string, size: string, qty: number) => {
    setLastChanged(slug + "|" + size);
    setCart((c) => c.map((x) => (x.slug === slug && x.size === size ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x)));
  }, []);

  const remove = useCallback((slug: string, size: string) => {
    setCart((c) => c.filter((x) => !(x.slug === slug && x.size === size)));
  }, []);

  const clear = useCallback(() => setCart([]), []);

  const toggleWish = useCallback(
    (slug: string) => {
      const has = wishlist.includes(slug);
      setWishlist((w) => (w.includes(slug) ? w.filter((x) => x !== slug) : [...w, slug]));
      return !has;
    },
    [wishlist],
  );

  const value = useMemo<StoreCtx>(() => {
    const count = cart.reduce((s, x) => s + x.qty, 0);
    const subtotal = cart.reduce((s, x) => s + x.qty * x.price, 0);
    return { cart, count, subtotal, add, setQty, remove, clear, cartOpen, setCartOpen, wishlist, toggleWish, toast, bump, lastChanged, hydrated };
  }, [cart, add, setQty, remove, clear, cartOpen, wishlist, toggleWish, toast, bump, lastChanged, hydrated]);

  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion={S().theme.motion === "off" ? "always" : "user"}>{children}</MotionConfig>
      {/* Flying thumbnails */}
      <div className="pointer-events-none fixed inset-0 z-[600]">
        {flyers.map((f) => (
          <motion.img
            key={f.id}
            src={f.src}
            alt=""
            className="absolute rounded-xl object-cover shadow-[var(--shadow-lift)]"
            initial={{ left: f.from.left + f.from.width / 2 - 32, top: f.from.top + f.from.height / 2 - 32, width: 64, height: 64, opacity: 1, scale: 1 }}
            animate={{
              left: [f.from.left + f.from.width / 2 - 32, (f.from.left + f.to.left) / 2, f.to.left + f.to.width / 2 - 12],
              top: [f.from.top + f.from.height / 2 - 32, Math.min(f.from.top, f.to.top) - 80, f.to.top + f.to.height / 2 - 12],
              width: [64, 48, 24],
              height: [64, 48, 24],
              opacity: [1, 1, 0.4],
            }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>
      {/* Toasts */}
      <div className="pointer-events-none fixed inset-x-0 top-[88px] z-[500] flex flex-col items-center gap-2 px-4 md:inset-x-auto md:end-6 md:top-24 md:items-end">
        <AnimatePresence>
          {/* the open cart already shows what was added */}
          {toasts.filter((t) => !cartOpen || t.tone === "error").map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto relative flex min-w-[260px] max-w-sm items-center gap-3 overflow-hidden rounded-2xl bg-ink-800 px-4 py-3 text-sm text-ink-50 shadow-[var(--shadow-lift)]"
              role="status"
            >
              <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${t.tone === "error" ? "bg-danger" : t.tone === "info" ? "bg-gold-500 text-on-accent" : "bg-herb-500"}`}>
                <Icon name={t.tone === "error" ? "close" : t.tone === "info" ? "leaf" : "check"} size={14} strokeWidth={2.4} />
              </span>
              <span>{t.text}</span>
              <motion.span className="absolute bottom-0 start-0 h-0.5 bg-gold-500" initial={{ width: "100%" }} animate={{ width: "0%" }} transition={{ duration: 3.2, ease: "linear" }} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
