"use client";

import { useEffect, useRef } from "react";

/**
 * Top block of a page that closes up while the page scrolls down (heading, picture and spacing together) and opens again on
 * the way up. It only sets --p from 0 (full size) to 1 (smallest); the sizes themselves are the .shrink-* rules in globals.css.
 */
export function ShrinkHero({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    const h1 = el?.querySelector<HTMLElement>(".shrink-title > h1");
    const root = document.documentElement;
    if (!el || !h1 || root.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let range = 400;
    let last = -1;
    let raf = 0;
    const set = (p: number) => {
      if (p !== last) el.style.setProperty("--p", String((last = p)));
    };
    const update = () => {
      raf = 0;
      set(Math.round(Math.min(1, Math.max(0, window.scrollY / range)) * 1000) / 1000);
    };
    const measure = () => {
      set(0); // sizes at the top of the page
      el.style.setProperty("--h", `${h1.offsetHeight}px`);
      range = Math.max(220, (h1.getBoundingClientRect().bottom + window.scrollY - 72) * 0.68);
      update();
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(update);
    };
    // a link to a place further down is measured with the block closed, as it will be on arrival
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href*="#"]')) return;
      set(1);
      setTimeout(update, 0);
    };
    // the browser must not move the page to make up for the block closing: that would scroll it further by itself
    root.style.setProperty("overflow-anchor", "none");
    measure();
    const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target) {
      set(1);
      target.scrollIntoView({ behavior: "instant" });
      update();
    }
    let alive = true;
    document.fonts?.ready.then(() => alive && measure());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    document.addEventListener("click", onClick, true);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      root.style.removeProperty("overflow-anchor");
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}
