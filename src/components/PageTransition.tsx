"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18nProvider";
import { AccountSkeleton, CartSkeleton, FormSkeleton, HomeSkeleton, PageSkeleton, ProductSkeleton, ShopSkeleton } from "./Skeletons";

export function Aurora({ className = "", fast }: { className?: string; fast?: boolean }) {
  return (
    <div className={`aurora grain ${fast ? "fast" : ""} ${className}`} aria-hidden>
      <span className="a1" />
      <span className="a2" />
      <span className="a3" />
    </div>
  );
}

type Kind = "home" | "product" | "shop" | "account" | "checkout" | "cart" | "dark" | "page";

function kindFor(path: string): Kind {
  if (path === "/") return "home";
  if (path.startsWith("/product/")) return "product";
  if (path.startsWith("/shop") || path.startsWith("/search") || path.startsWith("/wishlist")) return "shop";
  if (path === "/account") return "account";
  if (path.startsWith("/checkout")) return "checkout";
  if (path.startsWith("/cart")) return "cart";
  if (path.startsWith("/mens-vitality")) return "dark";
  return "page";
}

function SkeletonFor({ kind }: { kind: Kind }) {
  switch (kind) {
    case "home":
      return <HomeSkeleton />;
    case "product":
      return <ProductSkeleton />;
    case "shop":
      return <ShopSkeleton />;
    case "account":
      return <AccountSkeleton />;
    case "checkout":
      return (
        <div className="container-site section pt-8">
          <FormSkeleton />
        </div>
      );
    case "cart":
      return (
        <div className="container-site section pt-8">
          <CartSkeleton />
        </div>
      );
    case "dark":
      return (
        <div className="tone-fixed min-h-full bg-ink-900 pb-10">
          <PageSkeleton />
        </div>
      );
    default:
      return <PageSkeleton />;
  }
}

/**
 * Instant navigation: the moment a link is clicked, the next screen appears as a shimmer
 * skeleton shaped like that page. It stays until the new page has arrived, then fades away.
 */
export function PageTransition() {
  const { path: strip } = useI18n();
  const pathname = usePathname();
  const search = useSearchParams();
  const [pending, setPending] = useState<{ kind: Kind; top: number } | null>(null);
  const target = useRef("");

  // route arrived → remove the placeholder
  useEffect(() => {
    if (pending && location.pathname + location.search === target.current) setPending(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("hreflang")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin") || url.pathname.startsWith("/uploads")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (url.pathname === location.pathname && url.hash) return;
      target.current = url.pathname + url.search;
      const header = document.querySelector("header");
      const top = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
      setPending({ kind: kindFor(strip(url.pathname)), top });
    };
    // capture phase so this runs before next/link handles the click
    document.addEventListener("click", onClick, true);
    const onPop = () => setPending(null);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // safety: never leave the placeholder up if navigation was cancelled
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => setPending(null), 15000);
    return () => clearTimeout(t);
  }, [pending]);

  return (
    <AnimatePresence>
      {pending ? (
        <motion.div
          key="next-screen"
          className="fixed inset-x-0 bottom-0 z-[190] overflow-hidden bg-ink-50"
          style={{ top: pending.top }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          transition={{ duration: 0.12 }}
        >
          <SkeletonFor kind={pending.kind} />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
