"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./I18nProvider";
import { Icon } from "./Icon";

/** Same page in another language. With two languages it is one tap; with more, a short list. */
export function LanguageSwitch() {
  const { lang, langs, path, t } = useI18n();
  const rest = path(usePathname());
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  if (langs.length < 2) return null;
  const to = (code: string) => `/${code}${rest === "/" ? "" : rest}${typeof window !== "undefined" ? window.location.search : ""}`;
  const others = langs.filter((l) => l.code !== lang);
  const cls = "flex h-11 items-center gap-1.5 rounded-full px-3 text-[14px] text-ink-700 hover:bg-ink-100";
  if (others.length === 1) {
    const o = others[0];
    // a full page load, so the page comes back with the other language's direction and fonts
    return (
      <a href={to(o.code)} hrefLang={o.code} lang={o.code} className={cls} aria-label={t("change_language")}>
        <Icon name="globe" size={17} className="hidden sm:block" />
        {o.name}
      </a>
    );
  }
  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen(!open)} className={cls} aria-expanded={open} aria-label={t("change_language")}>
        <Icon name="globe" size={17} />
        <span className="hidden sm:inline">{langs.find((l) => l.code === lang)?.name}</span>
      </button>
      {open ? (
        <ul className="absolute start-0 top-[calc(100%+8px)] z-[260] min-w-40 sm:start-auto sm:end-0 rounded-[var(--radius-img)] border border-ink-200 bg-ink-0 p-1.5 shadow-[var(--shadow-lift)]">
          {langs.map((l) => (
            <li key={l.code}>
              <a href={to(l.code)} hrefLang={l.code} lang={l.code} className={`block rounded-[calc(var(--radius-img)*0.7)] px-3 py-2 text-[14px] ${l.code === lang ? "bg-ink-100 font-medium text-ink-800" : "text-ink-600 hover:bg-ink-50"}`}>
                {l.name}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
