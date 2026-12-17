"use client";

import Link from "./Link";
import { useT } from "./I18nProvider";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";
import type { ShopProduct } from "./ShopView";
import { Icon } from "./Icon";
import { btnClass } from "./ui";
import { GridSkeleton } from "./Skeletons";

export function WishlistView({ products }: { products: ShopProduct[] }) {
  const { wishlist, hydrated } = useStore();
  const t = useT();
  if (!hydrated) return <GridSkeleton count={4} />;
  const list = products.filter((p) => wishlist.includes(p.slug));
  if (!list.length)
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-50 text-brand-500">
          <Icon name="heart" size={34} />
        </span>
        <p className="font-display text-2xl font-semibold">{t("wishlist_empty")}</p>
        <p className="text-ink-500">{t("wishlist_empty_text")}</p>
        <Link href="/shop" className={btnClass("primary", "lg")}>{t("discover_products")}</Link>
      </div>
    );
  return (
    <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
      <AnimatePresence mode="popLayout">
        {list.map((p) => (
          <motion.div key={p.slug} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
            <ProductCard p={p} dark={p.category === "mens-vitality"} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
