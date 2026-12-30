"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLangRouter } from "./useLangRouter";
import { useI18n, useT } from "./I18nProvider";
import Link from "./Link";
import { useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { S, comingSoon, formatPrice, waLink } from "@/lib/catalog";
import { useStore } from "./StoreProvider";
import { AddToCartButton, WishButton } from "./ProductCard";
import { QtyStepper } from "./CartDrawer";
import { Icon, WhatsAppIcon } from "./Icon";
import { RollingNumber } from "./motion";
import { Badge, Stars, badgeTone, btnClass } from "./ui";

export function Gallery({ images, name, dark, slug }: { images: string[]; name: string; dark?: boolean; slug: string }) {
  const t = useT();
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    setDir(i > idx ? 1 : -1);
    setIdx((i + images.length) % images.length);
  };
  return (
    <div className="flex flex-col gap-3">
      <div
        ref={ref}
        className={`relative aspect-square cursor-zoom-in overflow-hidden rounded-[var(--radius-banner)] ${dark ? "bg-ink-800" : "bg-ink-100"}`}
        onMouseMove={(e) => {
          if (window.matchMedia("(hover: none)").matches) return;
          const r = ref.current!.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        onClick={() => setLightbox(true)}
      >
        <div className="absolute inset-0 transition-transform duration-[250ms] ease-[var(--ease-standard)]" style={{ transform: zoom ? "scale(2)" : "scale(1)", transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "center" }}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.img
            key={idx}
            src={images[idx]}
            alt={`${name} — image ${idx + 1}`}
            custom={dir}
            variants={{ enter: (d: number) => ({ opacity: 0, x: d * 30 }), center: { opacity: 1, x: 0 }, exit: (d: number) => ({ opacity: 0, x: d * -30 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
            style={{ viewTransitionName: idx === 0 ? `p-${slug}` : undefined } as React.CSSProperties}
          />
        </AnimatePresence>
        </div>
        <span className="pointer-events-none absolute bottom-3 end-3 hidden items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-ink-700 md:flex">
          <Icon name="zoom" size={14} /> {t("zoom_hint")}
        </span>
        {images.length > 1 ? (
          <>
            <button type="button" aria-label={t("previous_image")} onClick={(e) => { e.stopPropagation(); go(idx - 1); }} className="absolute start-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-800 shadow-[var(--shadow-soft)] md:hidden">
              <Icon name="chevronLeft" size={20} />
            </button>
            <button type="button" aria-label={t("next_image")} onClick={(e) => { e.stopPropagation(); go(idx + 1); }} className="absolute end-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-800 shadow-[var(--shadow-soft)] md:hidden">
              <Icon name="chevronRight" size={20} />
            </button>
          </>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="grid max-w-[368px] grid-cols-4 gap-2 sm:gap-3">
          {images.map((src, i) => (
            <button key={src + i} type="button" onClick={() => go(i)} aria-label={t("show_image_n", { n: i + 1 })} className={`relative aspect-square w-full overflow-hidden rounded-xl transition-opacity duration-200 ${i === idx ? "opacity-100" : "opacity-60 hover:opacity-90"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              {i === idx ? <motion.span layoutId="thumb-ring" className={`absolute inset-0 rounded-xl border-2 ${dark ? "border-gold-500" : "border-herb-500"}`} transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
            </button>
          ))}
        </div>
      ) : null}
      <AnimatePresence>
        {lightbox ? (
          <motion.div className="fixed inset-0 z-[400] flex items-center justify-center bg-ink-900/90 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLightbox(false)}>
            <motion.img src={images[idx]} alt={name} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="max-h-[90vh] max-w-full rounded-2xl object-contain" />
            <button type="button" aria-label={t("close")} className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
              <Icon name="close" size={24} />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function BuyBox({ p, dark }: { p: Product; dark?: boolean }) {
  const router = useLangRouter();
  const { t, lang } = useI18n();
  const { add, setCartOpen } = useStore();
  const variants = p.variants.length ? p.variants : [{ size: p.size, price: p.price, oldPrice: p.oldPrice }];
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const v = variants[vi];
  const soon = comingSoon(p);
  const out = soon || p.stock <= 0;
  const line = { slug: p.slug, name: p.name, size: v.size, price: v.price, image: p.images[0], vi: p.variants.length ? vi : undefined };
  const save = v.oldPrice && v.oldPrice > v.price ? Math.round(((v.oldPrice - v.price) / v.oldPrice) * 100) : 0;
  const muted = dark ? "text-ink-300" : "text-ink-500";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        {p.badge && !(save && badgeTone(p.badge) === "sale") ? <Badge tone={dark ? "dark" : badgeTone(p.badge)}>{p.badge}</Badge> : null}
        {!dark ? (
          // only where the ingredients say so, e.g. "100% olive oil"
          /^100\s?[%٪]/.test(p.ingredients.trim()) ? (
            <Badge tone="pure">
              <Icon name="leaf" size={12} /> {t("pure_100")}
            </Badge>
          ) : null
        ) : (
          <Badge tone="dark">
            <Icon name="lock" size={12} /> {t("discreet_packaging")}
          </Badge>
        )}
      </div>
      <div>
        <h1 className={`text-h1 ${dark ? "text-ink-50" : "text-ink-800"}`}>{p.name}</h1>
        {p.urduName && lang !== "ur" ? (
          <p className={`mt-1 text-xl ${dark ? "text-gold-300" : "text-herb-600"}`}>
            <span dir="rtl" lang="ur">{p.urduName}</span>
          </p>
        ) : null}
        <p className={`mt-3 text-base ${muted}`}>{p.short}</p>
        {p.reviews > 0 ? (
        <a href="#reviews" className={`mt-3 inline-flex items-center gap-2 text-sm ${muted} hover:underline`}>
          <Stars rating={p.rating} /> {p.rating.toFixed(1)} • {t("reviews_count", { count: p.reviews })}
        </a>
        ) : null}
      </div>
      <div className="flex flex-wrap items-baseline gap-3">
        <span className={`font-display text-3xl font-bold ${dark ? "text-gold-300" : "text-brand-500"}`}>
          {soon ? t("coming_soon") : <RollingNumber value={v.price} format={formatPrice} />}
        </span>
        {v.oldPrice && v.oldPrice > v.price ? <span className="text-lg text-ink-400 line-through">{formatPrice(v.oldPrice)}</span> : null}
        <AnimatePresence>
          {save ? (
            <motion.span key={save} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <Badge tone="sale">{t("save_percent", { percent: save })}</Badge>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <div>
        <p className={`label ${dark ? "!text-ink-200" : ""}`}>{t("size")}{variants.length === 1 ? <span className="ms-2 font-normal">{v.size}</span> : null}</p>
        <div className={variants.length > 1 ? "flex flex-wrap gap-2" : "hidden"}>
          {variants.map((x, i) => (
            <button
              key={x.size}
              type="button"
              aria-pressed={i === vi}
              onClick={() => setVi(i)}
              className={`relative h-11 overflow-hidden rounded-[var(--radius-btn)] border px-5 text-sm font-semibold transition-colors ${i === vi ? (dark ? "border-gold-500 text-on-accent" : "border-ink-800 text-white") : dark ? "border-ink-600 text-ink-200 hover:border-gold-700" : "border-ink-200 bg-white text-ink-700 hover:border-ink-400"}`}
            >
              {i === vi ? <motion.span layoutId={`size-${p.slug}`} className={`absolute inset-0 ${dark ? "bg-gold-500" : "bg-ink-800"}`} transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
              <span className="relative">{x.size}</span>
            </button>
          ))}
        </div>
      </div>
      {soon ? (
        <div className="space-y-3">
          <a href={waLink(t("ask_about_product", { name: p.name }))} target="_blank" rel="noopener noreferrer" className={btnClass("primary", "lg", "w-full")}>
            <WhatsAppIcon size={18} /> {t("ask_our_hakeem")}
          </a>
          <p className={`text-sm ${muted}`}>{t("coming_soon_note")}</p>
        </div>
      ) : (
      <>
      <div className="flex items-center gap-2 sm:gap-3">
        <QtyStepper size="lg" value={qty} onChange={(n) => setQty(Math.max(1, Math.min(20, n)))} />
        <AddToCartButton line={line} qty={qty} size="lg" className={`min-w-0 flex-1 !px-3 ${dark ? "!bg-gold-500 !text-on-accent" : ""}`} disabled={out} />
        <WishButton slug={p.slug} dark={dark} className="!h-[52px] !w-[52px] shrink-0 !rounded-[var(--radius-btn)] border border-ink-200" />
      </div>
      <button
        type="button"
        disabled={out}
        onClick={() => {
          add(line, qty, null);
          setCartOpen(false); // straight to checkout, without the cart on top
          router.push("/checkout");
        }}
        className={btnClass(dark ? "gold" : "secondary", "lg", "w-full")}
      >
        {t("buy_now")}
      </button>
      </>
      )}
      {soon ? null : (
      <ul className={`grid gap-3 rounded-2xl p-4 text-sm sm:grid-cols-3 ${dark ? "bg-ink-800 text-ink-200" : "bg-white text-ink-600"} border ${dark ? "border-gold-700/30" : "border-ink-200"}`}>
        <li className="flex items-center gap-2">
          <Icon name="cash" size={18} className={dark ? "text-gold-500" : "text-herb-500"} /> {t("cash_on_delivery")}
        </li>
        <li className="flex items-center gap-2">
          <Icon name="truck" size={18} className={dark ? "text-gold-500" : "text-herb-500"} /> {t("delivery_2_5_days")}
        </li>
        <li className="flex items-center gap-2">
          <Icon name="refresh" size={18} className={dark ? "text-gold-500" : "text-herb-500"} /> {t("easy_returns")}
        </li>
      </ul>
      )}
      {soon ? null : out ? <p className="font-semibold text-danger">{t("out_of_stock_preorder")}</p> : p.stock < 10 ? <p className="text-sm font-semibold text-warn">{t("only_n_left", { count: p.stock })}</p> : null}

      {/* Sticky mobile bar */}
      <div className={`fixed inset-x-0 bottom-0 z-[140] ${soon ? "hidden" : "flex"} items-center gap-3 border-t p-3 md:hidden ${dark ? "border-ink-700 bg-ink-900/95" : "border-ink-200 bg-white/95"} backdrop-blur`}>
        <div className="flex-1">
          <p className={`text-xs ${muted}`}>{v.size}</p>
          <p className={`font-bold ${dark ? "text-gold-300" : "text-brand-500"}`}>{formatPrice(v.price)}</p>
        </div>
        <AddToCartButton line={line} qty={qty} disabled={out} />
      </div>
    </div>
  );
}

export function ProductTabs({ p, dark }: { p: Product; dark?: boolean }) {
  const t = useT();
  const tabs = [
    { id: "desc", label: t("tab_description"), body: <p className="whitespace-pre-line">{p.description}</p> },
    {
      id: "benefits",
      label: t("tab_benefits"),
      body: (
        <ul className="space-y-2">
          {p.benefits.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${dark ? "bg-gold-500 text-on-accent" : "bg-herb-500 text-white"}`}>
                <Icon name="check" size={12} strokeWidth={2.6} />
              </span>
              {b}
            </li>
          ))}
        </ul>
      ),
    },
    { id: "how", label: t("tab_how_to_use"), body: <p>{p.howToUse}</p> },
    { id: "ingredients", label: t("tab_ingredients"), body: <p>{p.ingredients}</p> },
    { id: "precautions", label: t("tab_precautions"), body: <p>{p.precautions}</p> },
    { id: "shipping", label: t("tab_shipping"), body: <p>{t("product_shipping_text", { amount: formatPrice(S().store.freeDeliveryOver) })}</p> },
  ];
  const [active, setActive] = useState("desc");
  const [open, setOpen] = useState<string | null>("desc");
  const cur = tabs.find((x) => x.id === active)!;
  const text = dark ? "text-ink-200" : "text-ink-600";
  return (
    <>
      {/* Desktop tabs */}
      <div className="hidden md:block">
        <div role="tablist" className={`flex gap-1 border-b ${dark ? "border-ink-700" : "border-ink-200"}`}>
          {tabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={active === x.id} onClick={() => setActive(x.id)} className={`relative px-4 py-3 text-[15px] font-medium transition-colors ${active === x.id ? (dark ? "text-gold-300" : "text-ink-800") : dark ? "text-ink-400 hover:text-ink-100" : "text-ink-500 hover:text-ink-800"}`}>
              {x.label}
              {active === x.id ? <motion.span layoutId="tab-line" className={`absolute inset-x-3 -bottom-px h-0.5 ${dark ? "bg-gold-500" : "bg-brand-500"}`} transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={active} role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className={`max-w-3xl py-6 text-[16px] leading-relaxed ${text}`}>
            {cur.body}
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Mobile accordions */}
      <div className="md:hidden">
        {tabs.map((x) => (
          <div key={x.id} className={`border-b ${dark ? "border-ink-700" : "border-ink-200"}`}>
            <button type="button" onClick={() => setOpen(open === x.id ? null : x.id)} aria-expanded={open === x.id} className={`flex w-full items-center justify-between py-4 text-start font-semibold ${dark ? "text-ink-50" : "text-ink-800"}`}>
              {x.label}
              <motion.span animate={{ rotate: open === x.id ? 180 : 0 }}>
                <Icon name="chevronDown" size={18} />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {open === x.id ? (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className={`overflow-hidden ${text}`}>
                  <div className="pb-4">{x.body}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </>
  );
}

export function BoughtTogether({ items, dark }: { items: Pick<Product, "slug" | "name" | "price" | "size" | "images">[]; dark?: boolean }) {
  const { add, toast } = useStore();
  const t = useT();
  const total = items.reduce((s, x) => s + x.price, 0);
  return (
    <div className={`flex flex-col gap-6 rounded-[var(--radius-banner)] border p-6 lg:flex-row lg:items-center ${dark ? "border-gold-700/30 bg-ink-800" : "border-ink-200 bg-white"}`}>
      <div className="flex flex-1 flex-wrap items-center gap-3">
        {items.map((x, i) => (
          <div key={x.slug} className="flex items-center gap-3">
            <Link href={`/product/${x.slug}`} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.images[0]} alt="" className="h-20 w-20 rounded-xl object-cover" />
              <span className="max-w-[140px]">
                <span className={`block text-sm font-semibold leading-snug ${dark ? "text-ink-50" : "text-ink-800"}`}>{x.name}</span>
                <span className={`text-sm ${dark ? "text-gold-300" : "text-brand-500"}`}>{formatPrice(x.price)}</span>
              </span>
            </Link>
            {i < items.length - 1 ? <Icon name="plus" size={20} className="text-ink-400" /> : null}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 lg:items-end">
        <p className={`text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>{t("total_for_n_items", { count: items.length })}</p>
        <p className={`font-display text-2xl font-bold ${dark ? "text-gold-300" : "text-ink-800"}`}>{formatPrice(total)}</p>
        <button
          type="button"
          onClick={() => {
            items.forEach((x) => add({ slug: x.slug, name: x.name, size: x.size, price: x.price, image: x.images[0] }, 1, null));
            toast(t("n_items_added", { count: items.length }));
          }}
          className={btnClass("primary")}
        >
          {t("add_all_to_cart")}
        </button>
      </div>
    </div>
  );
}
