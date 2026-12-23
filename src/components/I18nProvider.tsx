"use client";

import { createContext, useContext, useMemo } from "react";
import { makeT, stripLang, toKey, withLang, type Dict, type LangInfo, type T } from "@/lib/i18n/core";

type Ctx = { lang: string; dir: "ltr" | "rtl"; langs: LangInfo[]; t: T; tm: (message: string) => string; href: (path: string) => string; path: (pathname: string) => string };
const I18n = createContext<Ctx | null>(null);

export function I18nProvider({ lang, dir, langs, dict, children }: { lang: string; dir: "ltr" | "rtl"; langs: LangInfo[]; dict: Dict; children: React.ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({
      lang,
      dir,
      langs,
      t: makeT(dict, dir === "rtl"),
      // a message from the server (in English) shown in the visitor's language when it has a translation
      tm: (m: string) => dict[`error_${toKey(m)}`] ?? m,
      href: (p: string) => withLang(p, lang),
      path: (p: string) => stripLang(p, langs.map((l) => l.code)),
    }),
    [lang, dir, langs, dict],
  );
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}
/** t("key") in the visitor's language. */
export function useT() {
  return useI18n().t;
}

/** Show an English message from the server in the visitor's language. */
export function useTm() {
  return useI18n().tm;
}
