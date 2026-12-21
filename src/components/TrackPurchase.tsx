"use client";

import { useEffect } from "react";
import { track } from "./Analytics";

/** Counts an order once, on its confirmation page (a reload doesn't count it again). */
export function TrackPurchase({ orderNo, total }: { orderNo: string; total: number }) {
  useEffect(() => {
    const k = `jd-counted-${orderNo}`;
    try {
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, "1");
    } catch {}
    // after the page view, so the order lands in the same visit
    const id = setTimeout(() => track("order", total), 400);
    return () => clearTimeout(id);
  }, [orderNo, total]);
  return null;
}
