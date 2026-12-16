"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { S } from "@/lib/site-settings";
import { Icon } from "./Icon";

/** Sun/moon switch. Remembers the visitor's choice on this device. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    setMode(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  }, []);
  if (!S().theme.allowToggle) return null;
  const next = mode === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        const root = document.documentElement;
        root.classList.add("theme-switching");
        root.setAttribute("data-theme", next);
        try {
          localStorage.setItem("jd-mode", next);
        } catch {}
        setMode(next);
        setTimeout(() => root.classList.remove("theme-switching"), 450);
      }}
      aria-label={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      title={mode === "dark" ? "Light mode" : "Dark mode"}
      className={`relative grid h-11 w-11 place-items-center overflow-hidden rounded-full hover:bg-ink-100 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mode ?? "x"}
          initial={{ y: 14, rotate: -60, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 60, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="grid place-items-center"
        >
          <Icon name={mode === "dark" ? "sun" : "moon"} size={20} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
