"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useState } from "react";
import { ProductCard, type CardProduct } from "./ProductCard";
import { Icon } from "./Icon";
import { WhatsAppButton } from "./ui";
import { waLink } from "@/lib/catalog";

type Stage = {
  id: "fertility" | "pregnancy";
  label: string;
  title: string;
  intro: string;
  steps: { t: string; d: string }[];
  care: string;
  products: CardProduct[];
};

export function MotherhoodJourney({ stages }: { stages: Stage[] }) {
  const [active, setActive] = useState<Stage["id"]>(stages[0].id);
  const st = stages.find((s) => s.id === active)!;
  return (
    <div>
      <LayoutGroup>
        <div role="tablist" aria-label="Choose your stage" className="inline-flex rounded-full bg-ink-100 p-1.5">
          {stages.map((s) => (
            <button key={s.id} role="tab" aria-selected={active === s.id} onClick={() => setActive(s.id)} className={`relative rounded-full px-5 py-3 text-[15px] font-medium transition-colors sm:px-7 ${active === s.id ? "text-ink-0" : "text-ink-600 hover:text-ink-800"}`}>
              {active === s.id ? <motion.span layoutId="journey-pill" className="absolute inset-0 rounded-full bg-brand-500" transition={{ type: "spring", stiffness: 420, damping: 36 }} /> : null}
              <span className="relative">{s.label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait">
        <motion.div key={st.id} role="tabpanel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="mt-14">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
            <div>
              <h3 className="text-h2">{st.title}</h3>
              <p className="text-lead mt-6 text-ink-600">{st.intro}</p>
              <p className="mt-8 flex gap-3 rounded-[var(--radius-img)] bg-gold-100 p-5 text-[15px] leading-relaxed text-ink-700">
                <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-gold-700" />
                {st.care}
              </p>
            </div>
            <ol>
              {st.steps.map((s, i) => (
                <motion.li key={s.t} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i + 0.1, duration: 0.4 }} className="grid grid-cols-[48px_1fr] gap-5 border-b border-ink-200 py-7 first:border-t">
                  <span className="grid h-12 w-12 place-items-center rounded-full border border-ink-300 font-display text-lg">{i + 1}</span>
                  <span>
                    <span className="block font-display text-[22px] tracking-[-0.015em]">{s.t}</span>
                    <span className="mt-1 block text-ink-500">{s.d}</span>
                  </span>
                </motion.li>
              ))}
            </ol>
          </div>

          <div className="mt-20">
            {st.products.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
                {st.products.map((p, i) => (
                  <motion.div key={p.slug} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 * i }}>
                    <ProductCard p={p} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-start gap-5 rounded-[var(--radius-card)] bg-ink-0 p-8 md:flex-row md:items-center md:justify-between md:p-10">
                <div>
                  <p className="font-display text-2xl tracking-[-0.02em]">Not sure which products are right for you?</p>
                  <p className="mt-2 max-w-lg text-ink-500">Tell us where you are in your journey and our hakeem will suggest the right products and routine.</p>
                </div>
                <WhatsAppButton href={waLink(`Assalam o Alaikum, I'd like help with ${st.label.toLowerCase()}.`)} size="lg">Ask our hakeem</WhatsAppButton>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
