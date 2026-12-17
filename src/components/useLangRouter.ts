"use client";

import { useRouter } from "next/navigation";
import { useI18n } from "./I18nProvider";

/** router.push / replace that keep the visitor's language. */
export function useLangRouter() {
  const r = useRouter();
  const { href } = useI18n();
  return { ...r, push: (p: string) => r.push(href(p)), replace: (p: string) => r.replace(href(p)), prefetch: (p: string) => r.prefetch(href(p)) };
}
