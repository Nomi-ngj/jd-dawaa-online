"use client";

import Link from "./Link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useI18n, useT } from "./I18nProvider";
import { S, formatPrice } from "@/lib/catalog";
import { useStore } from "./StoreProvider";
import { Icon } from "./Icon";
import { RollingNumber } from "./motion";
import { btnClass } from "./ui";

export function QtyStepper({ value, onChange, size = "md" }: { value: number; onChange: (v: number) => void; size?: "sm" | "md" | "lg" }) {
  const t = useT();
  const h = { sm: "h-9", md: "h-11", lg: "h-[52px]" }[size];
  return (
    <div className={`inline-flex ${h} shrink-0 items-center rounded-[var(--radius-btn)] border border-ink-200 bg-white text-ink-800`}>
      <button type="button" aria-label={t("decrease_quantity")} onClick={() => onChange(value - 1)} disabled={value <= 1} className="grid h-full w-9 place-items-center rounded-s-[var(--radius-btn)] text-ink-700 hover:bg-ink-50 disabled:opacity-40">
        <Icon name="minus" size={16} />
      </button>
      <span className="relative w-8 overflow-hidden text-center text-sm font-semibold tabular-nums" aria-live="polite">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} className="block" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.18 }}>
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <button type="button" aria-label={t("increase_quantity")} onClick={() => onChange(value + 1)} disabled={value >= 20} className="grid h-full w-9 place-items-center rounded-e-[var(--radius-btn)] text-ink-700 hover:bg-ink-50 disabled:opacity-40">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

export function FreeDeliveryBar({ subtotal }: { subtotal: number }) {
  const t = useT();
  const [before, after = ""] = t("free_delivery_add_more").split("{amount}");
  const left = Math.max(0, S().store.freeDeliveryOver - subtotal);
  const pct = Math.min(100, (subtotal / S().store.freeDeliveryOver) * 100);
  return (
    <div className="rounded-2xl bg-herb-50 p-3">
      <p className="mb-2 text-sm text-herb-700">
        {left > 0 ? (
          <>
            {before}<strong>{formatPrice(left)}</strong>{after}
          </>
        ) : (
          <strong>{t("free_delivery_unlocked")}</strong>
        )}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-herb-100">
        <motion.div className="h-full rounded-full bg-herb-500" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal, setQty, remove, lastChanged, toast } = useStore();
  const { t, dir } = useI18n();
  const off = dir === "rtl" ? "-100%" : "100%";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setCartOpen]);

  // When the last item is removed, show the empty cart for a moment, then slide the drawer away gently.
  const prevCount = useRef(cart.length);
  const [emptied, setEmptied] = useState(false);
  useEffect(() => {
    const was = prevCount.current;
    prevCount.current = cart.length;
    if (!(cartOpen && was > 0 && cart.length === 0)) return;
    setEmptied(true);
    const timer = setTimeout(() => {
      setCartOpen(false);
      setTimeout(() => toast(t("cart_empty_toast"), "info"), 320);
    }, 450);
    return () => clearTimeout(timer);
  }, [cart.length, cartOpen, setCartOpen, toast, t]);
  useEffect(() => {
    if (cartOpen) setEmptied(false);
  }, [cartOpen]);

  return (
    <AnimatePresence>
      {cartOpen ? (
        <>
          <motion.div className="fixed inset-0 z-[300] bg-ink-900/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: emptied ? 0.28 : 0.2 } }} onClick={() => setCartOpen(false)} />
          <motion.aside
            role="dialog"
            aria-label={t("shopping_cart")}
            className="fixed inset-y-0 end-0 z-[310] flex w-full max-w-[420px] flex-col bg-ink-25 shadow-[var(--shadow-lift)]"
            initial={{ x: off }}
            animate={{ x: 0 }}
            exit={emptied ? { x: off, opacity: 0.6, transition: { duration: 0.3, ease: [0.65, 0, 0.35, 1] } }   : { x: off, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between border-b border-ink-200 px-5 py-4">
              <h2 className="font-display text-xl font-semibold">{t("your_cart")}</h2>
              <button type="button" onClick={() => setCartOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink-100" aria-label={t("close_cart")}>
                <Icon name="close" size={22} />
              </button>
            </div>
            {cart.length === 0 ? (
              <motion.div
                className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center"
                initial={emptied ? { opacity: 0, y: 12 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.span
                  className="grid h-20 w-20 place-items-center rounded-full bg-herb-50 text-herb-500"
                  initial={emptied ? { scale: 0.6 } : false}
                  animate={{ scale: [null, 1.12, 1] }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Icon name="cart" size={36} />
                </motion.span>
                <p className="font-display text-xl font-semibold">{t("your_cart_is_empty")}</p>
                <p className="text-sm text-ink-500">{t("cart_empty_text")}</p>
                <Link href="/shop" onClick={() => setCartOpen(false)} className={btnClass("primary")}>
                  {t("start_shopping")}
                </Link>
              </motion.div>
            ) : (
              <>
                <div className="px-5 pt-4">
                  <FreeDeliveryBar subtotal={subtotal} />
                </div>
                <ul className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  <AnimatePresence initial={false}>
                    {cart.map((l) => {
                      const key = l.slug + "|" + l.size;
                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.25 } }}
                          transition={{ duration: 0.3 }}
                          className="relative flex gap-3 overflow-hidden rounded-2xl border border-ink-200 bg-white p-3"
                        >
                          {/* a soft flash in the theme's green on the line that just changed */}
                          {lastChanged === key ? <motion.span key={`${key}-${l.qty}`} aria-hidden className="pointer-events-none absolute inset-0 bg-herb-500/15" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 1.2 }} /> : null}
                          <Link href={`/product/${l.slug}`} onClick={() => setCartOpen(false)} className="shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={l.image} alt={l.name} className="h-20 w-20 rounded-xl object-cover" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold leading-snug text-ink-800">{l.name}</p>
                              <button type="button" onClick={() => remove(l.slug, l.size)} aria-label={t("remove_item", { name: l.name })} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-400 hover:bg-ink-100 hover:text-danger">
                                <Icon name="trash" size={16} />
                              </button>
                            </div>
                            <p className="text-xs text-ink-500">{l.size}</p>
                            <div className="mt-auto flex items-center justify-between gap-2">
                              <QtyStepper size="sm" value={l.qty} onChange={(v) => setQty(l.slug, l.size, v)} />
                              <span className="text-sm font-bold text-brand-500">
                                <RollingNumber value={l.price * l.qty} format={formatPrice} />
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="space-y-3 border-t border-ink-200 bg-white p-5">
                  <div className="flex items-center justify-between text-base">
                    <span className="text-ink-600">{t("subtotal")}</span>
                    <span className="text-lg font-bold">
                      <RollingNumber value={subtotal} format={formatPrice} />
                    </span>
                  </div>
                  <p className="text-xs text-ink-500">{t("delivery_at_checkout")}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href="/cart" onClick={() => setCartOpen(false)} className={btnClass("secondary", "md", "w-full")}>
                      {t("view_cart")}
                    </Link>
                    <Link href="/checkout" onClick={() => setCartOpen(false)} className={btnClass("primary", "md", "w-full")}>
                      {t("checkout")}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
