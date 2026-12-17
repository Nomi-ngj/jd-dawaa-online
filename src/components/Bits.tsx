"use client";

import Link from "./Link";
import { Icon } from "./Icon";
import { useT } from "./I18nProvider";

export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  const t = useT();
  return (
    <span className={`inline-flex items-center gap-0.5 text-gold-500 ${className}`} role="img" aria-label={t("rating_out_of_5", { rating })}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} fill={i <= Math.round(rating) ? "currentColor" : "none"} strokeWidth={1.4} />
      ))}
    </span>
  );
}

/** Where this page sits in the store (not the way the visitor came). */
export function Breadcrumb({ items, dark }: { items: { href?: string; label: string }[]; dark?: boolean }) {
  const t = useT();
  return (
    <nav aria-label={t("breadcrumb")} className={`text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {it.href ? (
              <Link href={it.href} className={`link-underline ${dark ? "hover:text-gold-300" : "hover:text-ink-800"}`}>
                {it.label}
              </Link>
            ) : (
              <span className={`${dark ? "text-ink-50" : "text-ink-800"} font-medium`} aria-current="page">
                {it.label}
              </span>
            )}
            {i < items.length - 1 ? <Icon name="chevronRight" size={14} className="opacity-60" /> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
