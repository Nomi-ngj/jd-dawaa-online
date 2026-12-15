"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/** Thin brand-red progress bar that runs on internal link clicks until the route changes. */
export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(false);
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname && url.search === location.search) return;
      setLoading(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <AnimatePresence>
      {loading ? (
        <motion.div
          className="fixed left-0 top-0 z-[700] h-[3px] bg-brand-500"
          initial={{ width: "0%", opacity: 1 }}
          animate={{ width: "85%", transition: { duration: 2.5, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ width: "100%", opacity: 0, transition: { duration: 0.25 } }}
        />
      ) : null}
    </AnimatePresence>
  );
}
