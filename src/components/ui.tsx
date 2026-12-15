import Link from "next/link";
import { Icon, WhatsAppIcon } from "./Icon";
import { formatPrice } from "@/lib/catalog";

type BtnVariant = "primary" | "secondary" | "ghost" | "whatsapp" | "dark" | "gold";
type BtnSize = "sm" | "md" | "lg";

export function btnClass(variant: BtnVariant = "primary", size: BtnSize = "md", extra = "") {
  const base =
    "group/btn relative inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap select-none transition-[background-color,color,box-shadow,transform,border-color] duration-150 ease-[var(--ease-standard)] hover:-translate-y-px hover:shadow-[var(--shadow-soft)] active:translate-y-0 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60";
  const sizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-[52px] px-7 text-base" }[size];
  const variants = {
    primary: "bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700",
    secondary: "border border-herb-500 text-herb-600 bg-transparent hover:bg-herb-50",
    ghost: "text-ink-800 hover:bg-ink-100",
    whatsapp: "bg-whatsapp text-whatsapp-ink hover:brightness-95",
    dark: "bg-ink-800 text-ink-50 hover:bg-ink-900",
    gold: "border border-gold-500 text-gold-300 hover:bg-gold-500/10",
  }[variant];
  return `${base} ${sizes} ${variants} ${extra}`;
}

export function ButtonLink({ href, children, variant = "primary", size = "md", className = "", external }: { href: string; children: React.ReactNode; variant?: BtnVariant; size?: BtnSize; className?: string; external?: boolean }) {
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={btnClass(variant, size, className)}>
        {children}
      </a>
    );
  return (
    <Link href={href} className={btnClass(variant, size, className)}>
      {children}
    </Link>
  );
}

export function WhatsAppButton({ href, children = "Chat on WhatsApp", size = "md", className = "" }: { href: string; children?: React.ReactNode; size?: BtnSize; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={btnClass("whatsapp", size, className)}>
      <WhatsAppIcon size={18} />
      {children}
    </a>
  );
}

export function Badge({ children, tone = "pure", className = "" }: { children: React.ReactNode; tone?: "pure" | "sale" | "new" | "dark" | "neutral"; className?: string }) {
  const t = {
    pure: "bg-herb-50 text-herb-600",
    sale: "bg-brand-50 text-brand-600",
    new: "bg-gold-100 text-gold-700",
    dark: "bg-ink-900/70 text-gold-300 border border-gold-700/40",
    neutral: "bg-ink-100 text-ink-600",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${t} ${className}`}>{children}</span>;
}

export function badgeTone(b: string): "sale" | "new" | "pure" {
  if (/save|sale|%/i.test(b)) return "sale";
  if (/new/i.test(b)) return "new";
  return "pure";
}

export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-gold-500 ${className}`} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} fill={i <= Math.round(rating) ? "currentColor" : "none"} strokeWidth={1.4} />
      ))}
    </span>
  );
}

export function Price({ price, oldPrice, className = "", dark }: { price: number; oldPrice?: number | null; className?: string; dark?: boolean }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className={`text-lg font-bold tabular-nums ${dark ? "text-ink-50" : "text-brand-500"}`}>{formatPrice(price)}</span>
      {oldPrice && oldPrice > price ? <span className="text-sm tabular-nums text-ink-400 line-through">{formatPrice(oldPrice)}</span> : null}
    </span>
  );
}

export function SectionHeader({ overline, title, sub, action, dark, center }: { overline?: string; title: string; sub?: string; action?: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10 ${center ? "flex-col items-center text-center" : ""}`}>
      <div className={`max-w-2xl ${center ? "mx-auto" : ""}`}>
        {overline ? <p className={`text-overline mb-2 ${dark ? "text-gold-500" : "text-herb-500"}`}>{overline}</p> : null}
        <h2 className={`text-h2 ${dark ? "text-gold-300" : "text-ink-800"}`}>{title}</h2>
        {sub ? <p className={`mt-3 text-base leading-relaxed ${dark ? "text-ink-200" : "text-ink-500"}`}>{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Breadcrumb({ items, dark }: { items: { href?: string; label: string }[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${dark ? "text-ink-300" : "text-ink-500"}`}>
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

export function LeafDecor({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`pointer-events-none ${className}`} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M20 180C60 120 110 80 180 20" />
      <path d="M60 128c-18-4-30-18-32-36 18 2 30 14 32 36Z" />
      <path d="M60 128c4-18 18-30 36-32-2 18-14 30-36 32Z" />
      <path d="M100 92c-18-4-30-18-32-36 18 2 30 14 32 36Z" />
      <path d="M100 92c4-18 18-30 36-32-2 18-14 30-36 32Z" />
      <path d="M140 56c-16-4-26-16-28-32 16 2 26 12 28 32Z" />
      <path d="M140 56c4-16 16-26 32-28-2 16-12 26-32 28Z" />
    </svg>
  );
}
