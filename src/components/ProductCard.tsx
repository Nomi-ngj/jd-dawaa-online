"use client";

import Link from "./Link";
import { useT } from "./I18nProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";
import { Icon } from "./Icon";
import { Badge, Price, badgeTone } from "./ui";
import { comingSoon } from "@/lib/catalog";

export type CardProduct = Pick<Product, "slug" | "name" | "short" | "size" | "price" | "oldPrice" | "images" | "badge" | "rating" | "reviews" | "stock" | "category"> & { soon?: boolean };


export function WishButton({ slug, className = "", dark }: { slug: string; className?: string; dark?: boolean }) {
  const { wishlist, toggleWish, toast } = useStore();
  const t = useT();
  const on = wishlist.includes(slug);
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? t("remove_from_wishlist") : t("add_to_wishlist")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggleWish(slug);
        if (added) {
          setBurst((b) => b + 1);
          toast(t("saved_to_wishlist"));
        }
      }}
      className={`relative grid h-9 w-9 place-items-center rounded-full backdrop-blur transition-colors ${dark ? "bg-ink-900/60 text-ink-100 hover:bg-ink-900" : "bg-white/85 text-ink-700 hover:bg-white"} ${className}`}
    >
      <motion.span key={on ? "on" : "off"} initial={{ scale: on ? 0.8 : 1 }} animate={{ scale: on ? [0.8, 1.15, 1] : 1 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className={on ? "text-brand-500" : ""}>
        <Icon name="heart" size={18} fill={on ? "currentColor" : "none"} />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && on ? (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute start-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-brand-400"
                  initial={{ x: -3, y: -3, scale: 1 }}
                  animate={{ x: Math.cos(a) * 18 - 3, y: Math.sin(a) * 18 - 3, scale: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              );
            })}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

export function AddToCartButton({
  line,
  qty = 1,
  className = "",
  full,
  size = "md",
  label,
  disabled,
}: {
  line: { slug: string; name: string; size: string; price: number; image: string; vi?: number };
  qty?: number;
  className?: string;
  full?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
  disabled?: boolean;
}) {
  const { add, toast } = useStore();
  const t = useT();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const ref = useRef<HTMLButtonElement>(null);
  const h = { sm: "h-9 text-sm", md: "h-11 text-[15px]", lg: "h-[52px] text-base" }[size];
  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled || state !== "idle"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setState("loading");
        setTimeout(() => {
          add(line, qty, ref.current);
          setState("done");
          toast(t("added_to_cart", { name: line.name }));
          setTimeout(() => setState("idle"), 1200);
        }, 280);
      }}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-btn)] px-5 font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.97] disabled:cursor-default ${h} ${full ? "w-full" : ""} ${
        state === "done" ? "bg-herb-500" : disabled ? "bg-ink-300" : "bg-brand-500 hover:bg-brand-600"
      } ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {state === "idle" && (
          <motion.span key="i" className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }}>
            <Icon name="cart" size={18} />
            {disabled ? t("out_of_stock") : label ?? t("add_to_cart")}
          </motion.span>
        )}
        {state === "loading" && (
          <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
            <span className="block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          </motion.span>
        )}
        {state === "done" && (
          <motion.span key="d" className="inline-flex items-center gap-2" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
            <Icon name="check" size={18} strokeWidth={2.4} />
            {t("added")}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

function QuickAdd({ p, dark }: { p: CardProduct; dark?: boolean }) {
  const { add, toast } = useStore();
  const t = useT();
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const out = p.stock <= 0;
  if (comingSoon(p)) return null; // nothing to order yet
  if (out) return <span className={`inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-medium shadow-[var(--shadow-card)] ${dark ? "bg-ink-900/85 text-ink-100" : "bg-ink-0 text-ink-700"}`}>{t("out_of_stock")}</span>;
  return (
    <button
      ref={ref}
      type="button"
      aria-label={t("add_name_to_cart", { name: p.name })}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add({ slug: p.slug, name: p.name, size: p.size, price: p.price, image: p.images[0] }, 1, ref.current);
        toast(t("added_to_cart", { name: p.name }));
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      className={`group/add flex h-11 items-center overflow-hidden rounded-full ps-3 pe-3 shadow-[var(--shadow-card)] transition-[background-color,width,padding] duration-300 ease-[var(--ease-enter)] disabled:opacity-60 ${
        done ? "bg-herb-500 text-ink-0" : dark ? "bg-ink-0 text-on-accent hover:bg-gold-300" : "bg-ink-0 text-ink-800 hover:bg-brand-500 hover:text-ink-0"
      }`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={done ? "d" : "a"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.18 }} className="grid h-5 w-5 place-items-center">
          <Icon name={done ? "check" : "plus"} size={19} strokeWidth={2} />
        </motion.span>
      </AnimatePresence>
      <span className="max-w-0 whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-300 group-hover/add:ms-2 group-hover/add:max-w-[120px] group-hover/add:opacity-100">
        {done ? t("added") : t("add_to_cart_short")}
      </span>
    </button>
  );
}

export function ProductCard({ p, dark, priority }: { p: CardProduct; dark?: boolean; priority?: boolean }) {
  const t = useT();
  const img2 = p.images[1];
  // "Almond Oil (Roghan Badam)" reads better as a name with the traditional name under it
  const [, title = p.name, inside] = p.name.replace(/^JD /, "").match(/^(.*?)(?:\s*\(([^)]*)\))?$/) ?? [];
  const sub = inside && inside !== p.size ? inside : null;
  return (
    <motion.article layout className={`group relative flex h-full flex-col ${dark ? "tone-fixed" : ""}`}>
      <div className={`relative aspect-[4/5] overflow-hidden rounded-[var(--radius-img)] ${dark ? "bg-ink-800" : "bg-ink-100"}`}>
        <Link href={`/product/${p.slug}`} className="absolute inset-0 block" aria-label={p.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.images[0]}
            alt={p.name}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-enter)] group-hover:scale-[1.05]"
            style={{ viewTransitionName: `p-${p.slug}` } as React.CSSProperties}
          />
          {img2 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img2} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          ) : null}
        </Link>
        {p.badge ? (
          <div className="pointer-events-none absolute start-2 top-3.5 max-w-[calc(100%-60px)] sm:start-3 sm:top-3">
            <Badge className="max-w-full truncate max-sm:!px-2 max-sm:!text-[11px]" tone={dark ? "dark" : badgeTone(p.badge)}>{p.badge}</Badge>
          </div>
        ) : null}
        <div className="absolute end-3 top-3 opacity-100 transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100">
          <WishButton slug={p.slug} dark={dark} />
        </div>
        <div className="absolute bottom-3 end-3">
          <QuickAdd p={p} dark={dark} />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-1 pt-3.5 sm:pt-4">
        <Link href={`/product/${p.slug}`} className={`line-clamp-2 font-display text-[17px] leading-snug tracking-[-0.01em] sm:text-[18px] ${dark ? "text-ink-0" : "text-ink-800"}`}>
          {title}
        </Link>
        <p className={`mt-0.5 flex justify-between gap-3 text-[13px] sm:text-sm ${dark ? "text-ink-0/60" : "text-ink-500"}`}>
          <span className="min-w-0 truncate">{sub ?? p.short}</span>
          <span className="max-w-[45%] shrink-0 truncate">{p.size}</span>
        </p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 pt-2">
          {comingSoon(p) ? <span className={`text-[15px] font-medium ${dark ? "text-gold-300" : "text-brand-500"}`}>{t("coming_soon")}</span> : <Price price={p.price} oldPrice={p.oldPrice} dark={dark} />}
          {p.reviews > 0 ? <span className={`flex items-center gap-1 text-[13px] ${dark ? "text-ink-0/60" : "text-ink-500"}`}><Icon name="star" size={12} fill="currentColor" className="text-gold-500" /> {p.rating.toFixed(1)}</span> : null}
        </div>
      </div>
    </motion.article>
  );
}
