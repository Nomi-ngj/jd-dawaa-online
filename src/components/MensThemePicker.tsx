"use client";

import { useEffect, useState } from "react";
import { MENS_THEMES } from "@/lib/site-settings";
import { useT } from "./I18nProvider";

/** Colour dots on the men's page. The choice colours only the men's section and is remembered on this device. */
export function MensThemePicker({ initial }: { initial: string }) {
  const t = useT();
  const [on, setOn] = useState(initial);
  useEffect(() => setOn(document.documentElement.getAttribute("data-mens") ?? initial), [initial]);
  const pick = (id: string) => {
    setOn(id);
    document.documentElement.setAttribute("data-mens", id);
    try {
      localStorage.setItem("jd-mens", id);
    } catch {}
  };
  return (
    <div role="radiogroup" aria-label={t("mens_colours")} className="flex flex-wrap items-center gap-1">
      <span className="me-2 text-sm text-ink-300">{t("mens_colours")}</span>
      {MENS_THEMES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={on === m.id}
          aria-label={t(`mens_theme_${m.id}`)}
          title={t(`mens_theme_${m.id}`)}
          onClick={() => pick(m.id)}
          className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${on === m.id ? "border-gold-500" : "border-transparent hover:border-ink-0/30"}`}
        >
          <span className="h-7 w-7 rounded-full border border-ink-0/25" style={{ background: `conic-gradient(${m.accent} 0 25%, ${m.second} 0 60%, ${m.main} 0)` }} />
        </button>
      ))}
    </div>
  );
}
