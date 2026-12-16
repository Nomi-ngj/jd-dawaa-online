"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Gentle, weighted page scrolling. Off when motion is off in admin or "reduce motion" is on. */
export function SmoothScroll() {
  useEffect(() => {
    const off = document.documentElement.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (off) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3.2), anchors: { offset: -100 }, prevent: (node) => !!node.closest("[role=dialog]") });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);
  return null;
}
