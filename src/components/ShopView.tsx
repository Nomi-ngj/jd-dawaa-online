"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useMemo, useState, useEffect } from "react";
import { categories, concernTags, formatPrice } from "@/lib/catalog";
import { ProductCard, type CardProduct } from "./ProductCard";
import { Icon } from "./Icon";
import { btnClass } from "./ui";
import { useI18n } from "./I18nProvider";

export type ShopProduct = CardProduct & { concerns: string[] };

const SORTS = [
  { id: "popular", label: "sort_popular" },
  { id: "newest", label: "sort_newest" },
  { id: "price-asc", label: "sort_price_low" },
  { id: "price-desc", label: "sort_price_high" },
  { id: "rating", label: "sort_top_rated" },
];

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`relative inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-full border px-3.5 text-sm font-medium transition-colors duration-200 ${on ? "border-herb-500 text-white" : "border-ink-200 bg-white text-ink-700 hover:border-herb-300"}`}
    >
      <AnimatePresence>
        {on ? <motion.span className="absolute inset-0 bg-herb-500" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} /> : null}
      </AnimatePresence>
      <span className="relative flex items-center gap-1.5">
        <AnimatePresence initial={false}>
          {on ? (
            <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: 14, opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="inline-flex overflow-hidden">
              <Icon name="check" size={14} strokeWidth={2.4} />
            </motion.span>
          ) : null}
        </AnimatePresence>
        {children}
      </span>
    </button>
  );
}

function Accordion({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-ink-200 py-4">
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-start font-semibold text-ink-800" aria-expanded={open}>
        {title}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <Icon name="chevronDown" size={18} />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="overflow-hidden">
            <div className="flex flex-wrap gap-2 pt-3">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function ShopView({ products, showCategoryFilter = true, initialConcern, dark }: { products: ShopProduct[]; showCategoryFilter?: boolean; initialConcern?: string; dark?: boolean }) {
  const { t, dir } = useI18n();
  const catName = (slug: string) => t(`category_${slug.replace(/-/g, "_")}_name`);
  const [cats, setCats] = useState<string[]>([]);
  const [concerns, setConcerns] = useState<string[]>(initialConcern ? [initialConcern] : []);
  // ?concern=hair in the link (read in the browser so the page itself can stay cached)
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("concern");
    if (c && !initialConcern) setConcerns([c]);
  }, [initialConcern]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState("popular");
  const [drawer, setDrawer] = useState(false);

  const priceCap = useMemo(() => Math.max(500, ...products.map((p) => p.price)), [products]);
  const usedCats = useMemo(() => categories().filter((c) => products.some((p) => p.category === c.slug)), [products]);
  const usedConcerns = useMemo(() => concernTags().filter((c) => products.some((p) => p.concerns.includes(c.tag))), [products]);

  const list = useMemo(() => {
    let l = products.filter((p) => (cats.length ? cats.includes(p.category) : true) && (concerns.length ? concerns.some((c) => p.concerns.includes(c)) : true) && (maxPrice ? p.price <= maxPrice : true) && (inStock ? p.stock > 0 : true));
    l = [...l];
    if (sort === "price-asc") l.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") l.sort((a, b) => b.price - a.price);
    else if (sort === "rating") l.sort((a, b) => b.rating - a.rating);
    else if (sort === "newest") l.reverse();
    return l;
  }, [products, cats, concerns, maxPrice, inStock, sort]);

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const active = [
    ...cats.map((c) => ({ k: "c" + c, label: catName(c), clear: () => toggle(cats, setCats, c) })),
    ...concerns.map((c) => ({ k: "n" + c, label: t(`tag_${c}`), clear: () => toggle(concerns, setConcerns, c) })),
    ...(maxPrice ? [{ k: "p", label: t("under_amount", { amount: formatPrice(maxPrice) }), clear: () => setMaxPrice(null) }] : []),
    ...(inStock ? [{ k: "s", label: t("in_stock"), clear: () => setInStock(false) }] : []),
  ];
  const reset = () => {
    setCats([]);
    setConcerns([]);
    setMaxPrice(null);
    setInStock(false);
  };

  const filters = (
    <div>
      {showCategoryFilter && usedCats.length > 1 ? (
        <Accordion title={t("filter_category")}>
          {usedCats.map((c) => (
            <Chip key={c.slug} on={cats.includes(c.slug)} onClick={() => toggle(cats, setCats, c.slug)}>
              {catName(c.slug)}
            </Chip>
          ))}
        </Accordion>
      ) : null}
      {usedConcerns.length ? (
        <Accordion title={t("filter_health_concern")}>
          {usedConcerns.map((c) => (
            <Chip key={c.tag} on={concerns.includes(c.tag)} onClick={() => toggle(concerns, setConcerns, c.tag)}>
              {t(`tag_${c.tag}`)}
            </Chip>
          ))}
        </Accordion>
      ) : null}
      <Accordion title={t("filter_price")}>
        <div className="w-full">
          <input type="range" min={200} max={priceCap} step={50} value={maxPrice ?? priceCap} onChange={(e) => setMaxPrice(Number(e.target.value) >= priceCap ? null : Number(e.target.value))} className="w-full accent-herb-500" aria-label={t("maximum_price")} dir="ltr" />
          <div className="mt-1 flex justify-between text-sm text-ink-500">
            <span>{formatPrice(200)}</span>
            <span className="font-semibold text-ink-800">{t("up_to_amount", { amount: formatPrice(maxPrice ?? priceCap) })}</span>
          </div>
        </div>
      </Accordion>
      <Accordion title={t("filter_availability")}>
        <Chip on={inStock} onClick={() => setInStock(!inStock)}>
          {t("in_stock_only")}
        </Chip>
      </Accordion>
    </div>
  );

  return (
    <div className={`grid gap-8 ${dark ? "" : "lg:grid-cols-[260px_1fr]"}`}>
      <aside className={dark ? "hidden" : "hidden lg:block"} aria-label={t("filters")}>
        <div className="sticky top-32">
          <p className="font-display text-xl font-semibold">{t("filters")}</p>
          {filters}
        </div>
      </aside>
      <div className="min-w-0">
        {/* phones: one-tap categories, so the filter drawer isn't needed for the common case */}
        {!dark && showCategoryFilter && usedCats.length > 1 ? (
          <div className="no-scrollbar -mx-[var(--container-x)] mb-5 flex gap-2 overflow-x-auto px-[var(--container-x)] lg:hidden">
            {usedCats.map((c) => (
              <span key={c.slug} className="shrink-0">
                <Chip on={cats.includes(c.slug)} onClick={() => toggle(cats, setCats, c.slug)}>
                  {catName(c.slug)}
                </Chip>
              </span>
            ))}
          </div>
        ) : null}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className={`text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>
            <motion.span key={list.length} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="font-semibold">
              {t("products_count", { count: list.length })}
            </motion.span>
          </p>
          <div className="flex items-center gap-2">
            {!dark ? (
              <button type="button" onClick={() => setDrawer(true)} className={btnClass("secondary", "sm", "lg:hidden")}>
                <Icon name="filter" size={16} /> {active.length ? t("filters_count", { count: active.length }) : t("filters")}
              </button>
            ) : null}
            <label className="sr-only" htmlFor="sort">
              {t("sort_by")}
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className={`h-9 rounded-full border px-3 text-sm ${dark ? "border-ink-600 bg-ink-800 text-ink-100" : "border-ink-200 bg-white text-ink-800"}`}>
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {t(s.label)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <LayoutGroup>
          <motion.div layout className={`flex flex-wrap gap-2 ${active.length ? "mb-5" : ""}`}>
            <AnimatePresence>
              {active.map((a) => (
                <motion.button
                  layout
                  key={a.k}
                  type="button"
                  onClick={a.clear}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-herb-50 px-3 text-sm font-medium text-herb-700 hover:bg-herb-100"
                >
                  {a.label} <Icon name="close" size={14} />
                </motion.button>
              ))}
              {active.length ? (
                <motion.button layout key="reset" type="button" onClick={reset} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-8 px-2 text-sm font-semibold text-brand-500 hover:underline">
                  {t("clear_all")}
                </motion.button>
              ) : null}
            </AnimatePresence>
          </motion.div>
          {list.length ? (
            <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
              <AnimatePresence mode="popLayout">
                {list.map((p, i) => (
                  <motion.div key={p.slug} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.4, delay: Math.min(i, 8) * 0.04, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }} className="h-full">
                    <ProductCard p={p} dark={dark} priority={i < 4} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-herb-50 text-herb-500">
                <Icon name="search" size={28} />
              </span>
              <p className="font-display text-xl font-semibold text-ink-800">{t("no_products_match")}</p>
              <button type="button" onClick={reset} className={btnClass("primary")}>
                {t("reset_filters")}
              </button>
            </motion.div>
          )}
        </LayoutGroup>
      </div>

      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div className="fixed inset-0 z-[300] bg-ink-900/45 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.div
              role="dialog"
              aria-label={t("filters")}
              className="fixed inset-y-0 start-0 z-[310] flex w-[88%] max-w-sm flex-col bg-white lg:hidden"
              initial={{ x: dir === "rtl" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: dir === "rtl" ? "100%" : "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between border-b border-ink-200 p-4">
                <p className="font-display text-xl font-semibold">{t("filters")}</p>
                <button type="button" onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink-100" aria-label={t("close_filters")}>
                  <Icon name="close" size={22} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4">{filters}</div>
              <div className="grid grid-cols-2 gap-2 border-t border-ink-200 p-4">
                <button type="button" onClick={reset} className={btnClass("secondary")}>
                  {t("reset")}
                </button>
                <button type="button" onClick={() => setDrawer(false)} className={btnClass("primary")}>
                  {t("show_count", { count: list.length })}
                </button>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
