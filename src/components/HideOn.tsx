"use client";

import { usePathname } from "next/navigation";
import { useI18n } from "./I18nProvider";

/** Leaves its content out on some pages, e.g. the big footer while somebody is paying. */
export function HideOn({ paths, children }: { paths: string[]; children: React.ReactNode }) {
  const { path } = useI18n();
  const here = path(usePathname());
  return paths.some((p) => here === p || here.startsWith(p + "/")) ? null : <>{children}</>;
}
