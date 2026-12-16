import Link from "next/link";
import { Icon, WhatsAppIcon } from "./Icon";
import { formatPrice } from "@/lib/catalog";

type BtnVariant = "primary" | "secondary" | "ghost" | "whatsapp" | "dark" | "gold";
type BtnSize = "sm" | "md" | "lg";

export function btnClass(variant: BtnVariant = "primary", size: BtnSize = "md", extra = "") {
  const base =
    "group/btn relative inline-flex items-center justify-center gap-2.5 rounded-[var(--radius-btn)] font-medium tracking-[0.02em] whitespace-nowrap select-none transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-[var(--ease-standard)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";
  const sizes = { sm: "h-10 px-5 text-sm", md: "h-12 px-6 text-[15px]", lg: "h-14 px-8 text-base" }[size];
  const variants = {
    primary: "bg-brand-500 text-ink-0 hover:bg-brand-600 shadow-[0_10px_30px_-12px_var(--t-action)]",
    secondary: "border border-ink-300 text-ink-800 bg-transparent hover:border-ink-800",
    ghost: "text-ink-700 hover:bg-ink-100",
    whatsapp: "bg-whatsapp text-whatsapp-ink hover:brightness-95",
    dark: "bg-ink-800 text-ink-0 hover:bg-ink-900",
    gold: "border border-ink-0/30 text-ink-0 hover:bg-ink-0/10 backdrop-blur",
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
    pure: "bg-ink-0/85 text-herb-500 backdrop-blur",
    sale: "bg-gold-500 text-on-accent",
    new: "bg-ink-800 text-ink-0",
    dark: "bg-ink-0/10 text-gold-300 backdrop-blur",
    neutral: "bg-ink-100 text-ink-600",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium ${t} ${className}`}>{children}</span>;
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
      <span className={`text-[17px] font-semibold tabular-nums ${dark ? "text-ink-0" : "text-ink-800"}`}>{formatPrice(price)}</span>
      {oldPrice && oldPrice > price ? <span className="text-sm tabular-nums text-ink-400 line-through">{formatPrice(oldPrice)}</span> : null}
    </span>
  );
}

export function SectionHeader({ overline, title, sub, action, dark, center }: { overline?: string; title: string; sub?: string; action?: React.ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <div className={`mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16 ${center ? "flex-col items-center text-center" : ""}`}>
      <div className={`max-w-3xl ${center ? "mx-auto" : ""}`}>
        {overline ? <p className={`text-overline mb-4 ${dark ? "text-gold-300" : "text-herb-600"}`}>{overline}</p> : null}
        <h2 className={`text-h2 ${dark ? "text-ink-0" : "text-ink-800"}`}>{title}</h2>
        {sub ? <p className={`text-lead mt-5 max-w-2xl ${dark ? "text-ink-0/70" : "text-ink-500"}`}>{sub}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function ArrowLink({ href, children, dark }: { href: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 text-[15px] font-medium ${dark ? "text-ink-0" : "text-ink-800"}`}>
      <span className="link-underline">{children}</span>
      <span className={`grid h-8 w-8 place-items-center rounded-full border transition-all duration-300 group-hover:translate-x-1 ${dark ? "border-ink-0/30" : "border-ink-300 group-hover:border-ink-800"}`}>
        <Icon name="arrowRight" size={15} />
      </span>
    </Link>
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

export function LeafDecor(_: { className?: string }) {
  return null;
}
