"use client";

import { createContext, useContext } from "react";
import { setRuntimeSettings, type SiteSettings } from "@/lib/site-settings";

const Ctx = createContext<SiteSettings | null>(null);

export function SettingsProvider({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  // make S() return these values in the browser before any child renders
  setRuntimeSettings(settings);
  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>;
}

export function useSettings() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSettings outside SettingsProvider");
  return s;
}
