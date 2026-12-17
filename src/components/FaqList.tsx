"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Icon } from "./Icon";

export function FaqList({ items, dark }: { items: { q: string; a: string }[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={`divide-y rounded-2xl border ${dark ? "divide-ink-700 border-ink-700 bg-ink-800" : "divide-ink-200 border-ink-200 bg-white"}`}>
      {items.map((it, i) => (
        <div key={it.q}>
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className={`flex w-full items-center justify-between gap-4 px-5 py-4 text-start font-semibold ${dark ? "text-ink-50" : "text-ink-800"}`}>
            {it.q}
            <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.2 }} className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${dark ? "bg-ink-700 text-gold-300" : "bg-ink-100 text-ink-700"}`}>
              <Icon name="plus" size={16} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i ? (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="overflow-hidden">
                <p className={`px-5 pb-5 leading-relaxed ${dark ? "text-ink-300" : "text-ink-600"}`}>{it.a}</p>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
