"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { GLASS_THEME, S, THEME_PRESETS, googleFontsUrl } from "@/lib/site-settings";
import { Icon } from "./Icon";
import { useT } from "./I18nProvider";

type Mode = "light" | "dark";
type Swatch = { id: string; name: string; note: string; bg: string; action: string; accent: string; darkBg: string; darkAction: string; darkAccent: string };

const MODE_KEY = "jd-mode";
const PALETTE_KEY = "jd-palette";

function swatches(): Swatch[] {
  const t = S().theme;
  const site = THEME_PRESETS.find((p) => p.id === t.preset);
  const first: Swatch = { id: t.preset, name: site?.name ?? "JD Classic", note: "Our signature look", bg: t.bg, action: t.action, accent: t.accent, darkBg: t.dark.bg, darkAction: t.dark.action, darkAccent: t.dark.accent };
  const rest = THEME_PRESETS.filter((p) => p.id !== t.preset).map((p) => ({ id: p.id, name: p.name, note: p.note, bg: p.theme.bg, action: p.theme.action, accent: p.theme.accent, darkBg: p.theme.dark.bg, darkAction: p.theme.dark.action, darkAccent: p.theme.dark.accent }));
  return [first, ...rest];
}

/** Apply a theme to the page and remember it on this device. The site's own theme means "no data-palette". */
function applyPalette(id: string) {
  const root = document.documentElement;
  const site = S().theme.preset;
  root.classList.add("theme-switching");
  if (id === site) root.removeAttribute("data-palette");
  else {
    const p = THEME_PRESETS.find((x) => x.id === id);
    if (!p) return;
    let link = document.getElementById("jd-palette-font") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.id = "jd-palette-font";
      document.head.appendChild(link);
    }
    link.href = googleFontsUrl({ ...S().theme, ...p.theme });
    root.setAttribute("data-palette", id);
  }
  root.toggleAttribute("data-glass", id === GLASS_THEME);
  try {
    if (id === site) localStorage.removeItem(PALETTE_KEY);
    else localStorage.setItem(PALETTE_KEY, id);
  } catch {}
  setTimeout(() => root.classList.remove("theme-switching"), 450);
}

function applyMode(m: Mode) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.setAttribute("data-theme", m);
  try {
    localStorage.setItem(MODE_KEY, m);
  } catch {}
  setTimeout(() => root.classList.remove("theme-switching"), 450);
}

/** Header button: pick one of the themes and light or dark. Both choices are remembered on this device.
 *  `inMenu`: inside the phone menu the choices open below the button at full width (put it in a wrapping flex row). */
export function ThemeToggle({ className = "", inMenu }: { className?: string; inMenu?: boolean }) {
  const tr = useT();
  const t = S().theme;
  const palettesOn = t.allowPalettes !== false;
  const [mode, setMode] = useState<Mode | null>(null);
  const [palette, setPalette] = useState<string>(t.preset);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    setMode(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    setPalette(root.getAttribute("data-palette") ?? S().theme.preset);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!t.allowToggle && !palettesOn) return null;

  // Only light/dark allowed: keep the simple sun/moon switch
  if (!palettesOn) {
    const next: Mode = mode === "dark" ? "light" : "dark";
    return (
      <button type="button" onClick={() => { applyMode(next); setMode(next); }} aria-label={mode === "dark" ? tr("switch_to_light") : tr("switch_to_dark")} className={`relative grid h-11 w-11 place-items-center overflow-hidden rounded-full hover:bg-ink-100 ${className}`}>
        <Icon name={mode === "dark" ? "sun" : "moon"} size={20} />
      </button>
    );
  }

  const list = swatches();
  return (
    <div ref={box} className={`${inMenu ? "contents" : "relative"} ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={tr("change_theme")}
        title={tr("theme")}
        className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink-100"
      >
        <span className="relative block h-[22px] w-[22px] overflow-hidden rounded-full border border-ink-300" aria-hidden>
          <span className="absolute inset-0" style={{ background: "conic-gradient(var(--t-action) 0 33%, var(--t-accent) 0 66%, var(--t-bg) 0)" }} />
        </span>
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            role="dialog"
            aria-label={tr("choose_a_theme")}
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.15 } }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => inMenu && panel.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })}
            ref={panel}
            className={`rounded-[var(--radius-card)] border border-ink-200 bg-ink-0 ${inMenu ? "ms-3 mt-2 w-[calc(100%-0.75rem)] scroll-mb-4 p-4" : "absolute end-0 top-[calc(100%+10px)] z-[260] w-[min(92vw,360px)] origin-top-right p-5 shadow-[var(--shadow-lift)] rtl:origin-top-left"}`}
            data-lenis-prevent
          >
            <p className="font-display text-[20px] text-ink-800">{tr("theme")}</p>
            <p className="mt-1 text-[13px] text-ink-500">{tr("theme_saved_on_device")}</p>

            {t.allowToggle ? (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-[var(--radius-btn)] bg-ink-100 p-1" role="radiogroup" aria-label={tr("light_or_dark")}>
                {(["light", "dark"] as Mode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={mode === m}
                    onClick={() => { applyMode(m); setMode(m); }}
                    className={`flex h-10 items-center justify-center gap-2 rounded-[var(--radius-btn)] text-[14px] transition-colors ${mode === m ? "bg-ink-0 text-ink-800 shadow-[var(--shadow-soft)]" : "text-ink-500 hover:text-ink-800"}`}
                  >
                    <Icon name={m === "dark" ? "moon" : "sun"} size={16} /> {m === "dark" ? tr("dark") : tr("light")}
                  </button>
                ))}
              </div>
            ) : null}

            <ul className="mt-4 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={tr("colour_theme")}>
              {list.map((sw) => {
                const on = palette === sw.id;
                const dark = mode === "dark";
                return (
                  <li key={sw.id}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => { applyPalette(sw.id); setPalette(sw.id); }}
                      className={`group w-full rounded-[calc(var(--radius-card)*0.6)] border p-2.5 text-start transition-colors ${on ? "border-ink-800" : "border-ink-200 hover:border-ink-400"}`}
                    >
                      <span className="relative flex h-14 items-end gap-1.5 overflow-hidden rounded-[calc(var(--radius-card)*0.4)] p-2" style={{ background: dark ? sw.darkBg : sw.bg }}>
                        <span className="h-full flex-1 rounded-[3px]" style={{ background: dark ? sw.darkAction : sw.action }} />
                        <span className="h-2/3 w-4 rounded-[3px]" style={{ background: dark ? sw.darkAccent : sw.accent }} />
                        {on ? (
                          <span className="absolute end-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink-800 text-ink-0">
                            <Icon name="check" size={12} />
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-2 block text-[13.5px] font-medium text-ink-800">{tr(`theme_${sw.id.replace(/-/g, "_")}`)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
