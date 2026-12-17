"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useState } from "react";
import { ProductCard, type CardProduct } from "./ProductCard";
import { Icon } from "./Icon";
import { btnClass } from "./ui";
import { useI18n } from "./I18nProvider";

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
  const { t, dir } = useI18n();
  const [active, setActive] = useState<Stage["id"]>(stages[0].id);
  const st = stages.find((s) => s.id === active)!;
  return (
    <div>
      <LayoutGroup>
        <div role="tablist" aria-label={t("choose_your_stage")} className="mt-12 grid gap-3 sm:grid-cols-2">
          {stages.map((s, i) => {
            const on = active === s.id;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={on}
                onClick={() => setActive(s.id)}
                className={`relative overflow-hidden rounded-[var(--radius-card)] border p-6 text-start transition-colors duration-300 sm:p-7 ${on ? "tone-fixed border-transparent text-ink-0" : "border-ink-200 bg-ink-25 text-ink-800 hover:border-brand-300"}`}
              >
                {on ? <motion.span layoutId="journey-card" className="velvet absolute inset-0" transition={{ type: "spring", stiffness: 380, damping: 36 }} /> : null}
                <span className="relative flex items-start justify-between gap-4">
                  <span>
                    <span className={`block text-[13px] tracking-[0.08em] ${on ? "text-gold-300" : "text-gold-700"}`}>{t("stage_n", { n: i + 1 })}</span>
                    <span className={`mt-2 block font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight ${on ? "text-ink-0" : ""}`}>{s.label}</span>
                  </span>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${on ? "border-gold-500 bg-gold-500 text-on-accent" : "border-ink-300 text-ink-500"}`}>
                    <Icon name={on ? "check" : "arrowRight"} size={17} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <AnimatePresence mode="wait">
        <motion.div key={st.id} role="tabpanel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="mt-14">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-24">
            <div>
              <h3 className="font-display text-[clamp(1.9rem,1.4rem+1.6vw,2.75rem)] leading-[1.06] tracking-[-0.015em]">{st.title}</h3>
              <p className="mt-6 text-[17px] leading-relaxed text-ink-600">{st.intro}</p>
              <p className="mt-8 flex gap-3 rounded-[calc(var(--radius-card)*0.6)] border border-gold-500/40 bg-gold-100/70 p-5 text-[15px] leading-relaxed text-ink-700">
                <Icon name="shield" size={20} className="mt-0.5 shrink-0 text-gold-700" />
                {st.care}
              </p>
            </div>
            <ol>
              {st.steps.map((s, i) => (
                <motion.li key={s.t} initial={{ opacity: 0, x: dir === "rtl" ? -16 : 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i + 0.1, duration: 0.4 }} className="grid grid-cols-[52px_1fr] gap-5 border-b border-brand-500/15 py-7 first:border-t">
                  <span className="grid h-[52px] w-[52px] place-items-center rounded-full bg-brand-500 font-display text-xl text-[var(--t-surface)] shadow-[0_0_0_4px_color-mix(in_oklab,var(--t-accent)_35%,transparent)]">{i + 1}</span>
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
              <div className="flex flex-col items-start gap-6 rounded-[var(--radius-card)] border border-gold-500/40 bg-ink-25 p-8 md:flex-row md:items-center md:justify-between md:p-10">
                <div className="flex gap-5">
                  <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-500 text-on-accent sm:grid"><Icon name="leaf" size={20} /></span>
                  <div>
                    <p className="font-display text-[26px] leading-tight tracking-[-0.01em]">{t("not_sure_which_products")}</p>
                    <p className="mt-2 max-w-lg text-ink-500">{t("tell_us_your_stage")}</p>
                  </div>
                </div>
                <a href="#private-consult" className={btnClass("primary", "lg")}>{t("ask_our_hakeem")}</a>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
