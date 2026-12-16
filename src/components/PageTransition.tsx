"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { S } from "@/lib/site-settings";

export function Aurora({ className = "", fast }: { className?: string; fast?: boolean }) {
  return (
    <div className={`aurora grain ${fast ? "fast" : ""} ${className}`} aria-hidden>
      <span className="a1" />
      <span className="a2" />
      <span className="a3" />
    </div>
  );
}

/**
 * Page transition: on an internal link click a curtain of moving light rises over the page,
 * the route changes behind it, then the curtain lifts away. Falls back to a thin progress bar
 * when motion is set to "subtle"/"off" in Admin or the visitor prefers reduced motion.
 */
export function PageTransition() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [phase, setPhase] = useState<"idle" | "cover" | "reveal">("idle");
  const covered = useRef(false);
  const routeChanged = useRef(false);
  const startPath = useRef("");
  const [bar, setBar] = useState(false);

  const full = () => S().theme.motion === "full" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const maybeReveal = () => {
    if (covered.current && routeChanged.current) {
      setPhase("reveal");
      covered.current = false;
      routeChanged.current = false;
    }
  };

  useEffect(() => {
    setBar(false);
    if (phase === "cover" && location.pathname + location.search !== startPath.current) {
      routeChanged.current = true;
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      maybeReveal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (url.pathname === location.pathname && url.hash) return;
      startPath.current = location.pathname + location.search;
      if (full()) {
        covered.current = false;
        routeChanged.current = false;
        setPhase("cover");
      } else setBar(true);
    };
    // capture phase: runs before next/link calls preventDefault()
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // safety: never leave the curtain stuck
  useEffect(() => {
    if (phase !== "cover") return;
    const t = setTimeout(() => setPhase("reveal"), 6000);
    return () => clearTimeout(t);
  }, [phase]);

  return (
    <>
      <AnimatePresence>
        {bar ? (
          <motion.div
            className="fixed left-0 top-0 z-[700] h-[3px] bg-gold-500"
            initial={{ width: "0%" }}
            animate={{ width: "85%", transition: { duration: 2.5, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ width: "100%", opacity: 0, transition: { duration: 0.25 } }}
          />
        ) : null}
      </AnimatePresence>
      <AnimatePresence onExitComplete={() => setPhase("idle")}>
        {phase === "cover" ? (
          <motion.div
            key="curtain"
            className="tone-fixed pointer-events-auto fixed inset-0 z-[650] overflow-hidden"
            initial={{ clipPath: "inset(100% 0% 0% 0% round 48px 48px 0 0)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 0px 0px 0 0)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0% round 0 0 48px 48px)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={(def) => {
              if (typeof def === "object" && def && "clipPath" in def && String((def as { clipPath: string }).clipPath).startsWith("inset(0%")) {
                covered.current = true;
                maybeReveal();
              }
            }}
          >
            <Aurora fast />
            <motion.div
              className="absolute inset-0 grid place-items-center"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.4 } }}
              exit={{ opacity: 0, y: -24, transition: { duration: 0.2 } }}
            >
              <span className="flex items-center gap-3 text-white">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10 font-display text-2xl backdrop-blur">JD</span>
              </span>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
