import { ShrinkHero } from "./ShrinkHero";
import Link from "./Link";
import type { Product } from "@/lib/types";
import type { T } from "@/lib/i18n/core";
import { formatPrice } from "@/lib/catalog";
import { Icon } from "./Icon";
import { Reveal } from "./motion";
import { AddPackageButton } from "./AddPackageButton";

/** What's in the box: the oils listed in "ingredients" when it is a list, otherwise the benefits. */
function contents(p: Product): string[] {
  const head = p.ingredients.split(/[—–]/)[0];
  const parts = head.split(",").map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
  if (parts.length >= 2 && parts.length <= 6 && !/see /i.test(head)) return parts;
  return p.benefits.slice(0, 4);
}

/** The circular seal that slowly turns beside the package photo. */
function Seal({ save, t }: { save: string | null; t: T }) {
  const ring = t("seal_ring_text");
  return (
    <div className="seal pointer-events-none absolute -start-5 -top-5 z-10 h-24 w-24 sm:-start-10 sm:-top-10 sm:h-40 sm:w-40" aria-hidden>
      <svg viewBox="0 0 200 200" className="seal-ring absolute inset-0 h-full w-full">
        <defs>
          <path id="seal-path" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="98" fill="var(--color-gold-500)" />
        <circle cx="100" cy="100" r="92" fill="none" stroke="var(--color-on-accent)" strokeOpacity="0.35" strokeWidth="1" />
        <text fill="var(--color-on-accent)" fontSize="12.5" letterSpacing="2.8" fontFamily="var(--font-sans)">
          <textPath href="#seal-path">{ring}</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center text-on-accent">
        <div>
          {save ? (
            <>
              <p className="font-display text-[22px] leading-none sm:text-[34px]">{save}</p>
              <p className="mt-0.5 text-[10px] tracking-[0.06em] sm:mt-1 sm:text-[11px] sm:tracking-[0.12em]">{t("you_save")}</p>
            </>
          ) : (
            <p className="font-display text-[26px] italic leading-none">JD</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function PackageBanner({ product, label, t }: { product: Product; label: string; t: T }) {
  const items = contents(product);
  const save = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : 0;
  const savePct = save ? `${Math.round((save / (product.oldPrice as number)) * 100)}%` : null;
  const image = product.images[0];
  const title = product.name.replace(/\s*\([^)]*\)\s*$/, "");
  return (
    <ShrinkHero>
      <div className="tone-fixed velvet relative isolate overflow-hidden text-ink-0">
        <span className="velvet-glow" aria-hidden />
        <div className="container-site shrink-pad grid items-center gap-10 [--pb:3rem] [--pt:2rem] lg:min-h-[calc(min(820px,100svh-120px)*(1-.45*var(--p,0)))] lg:grid-cols-[1.05fr_1fr] lg:gap-20 lg:[--pb:5rem] lg:[--pt:5rem]">
          <div className="max-w-xl">
            <Reveal>
              <p className="flex items-center gap-3 text-[14px] tracking-[0.08em] text-gold-300">
                <span className="h-px w-10 bg-gold-500" />
                {label}
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="shrink-title"><h1 className="mt-4 lg:mt-7 font-display text-[clamp(2.75rem,1.6rem+4.4vw,5.75rem)] leading-[0.98] tracking-[-0.02em] text-ink-0">{title}</h1></div>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-0/72">{product.short}</p>
            </Reveal>
            <Reveal delay={0.24} className="hidden sm:block">
              <ul className="mt-9 grid grid-cols-2 gap-x-8 border-t border-ink-0/15">
                {items.map((it) => (
                  <li key={it} className="flex items-center gap-3 border-b border-ink-0/15 py-3.5 text-[15px] text-ink-0/88">
                    <Icon name="check" size={15} className="shrink-0 text-gold-300" />
                    {it}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.32} className="mt-7 flex flex-wrap items-end lg:mt-10 gap-x-6 gap-y-3">
              <p className="font-display text-[44px] leading-none text-ink-0">{formatPrice(product.price)}</p>
              {save ? (
                <p className="flex gap-3 pb-1.5 text-[15px] text-ink-0/60">
                  <span className="line-through" dir="ltr">{formatPrice(product.oldPrice as number)}</span>
                  <span className="text-gold-300">{t("save_amount", { amount: formatPrice(save) })}</span>
                </p>
              ) : null}
            </Reveal>
            <Reveal delay={0.4} className="mt-6 lg:mt-9 flex flex-wrap gap-3">
              <AddPackageButton line={{ slug: product.slug, name: product.name, size: product.size, price: product.price, image }} soldOut={product.stock <= 0} />
              <Link href={`/product/${product.slug}`} className="group inline-flex h-14 items-center gap-2 px-2 text-[15px] tracking-[0.02em] text-ink-0/85 transition-colors hover:text-ink-0">
                <span className="link-underline">{t("see_whats_inside")}</span>
                <Icon name="arrowRight" size={17} className="transition-transform duration-300 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <Reveal fade={false} delay={0.15} className="relative order-first mx-auto w-full max-w-[540px] px-4 pt-4 sm:px-0 lg:order-none lg:pt-0">
            <Link href={`/product/${product.slug}`} className="shrink-media group relative block">
              <div className="absolute -inset-3 border border-gold-500/45 sm:-inset-4" aria-hidden />
              <div className="relative aspect-[3/2] overflow-hidden bg-ink-900 sm:aspect-[4/5] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.75)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={product.name} fetchPriority="high" className="h-full w-full scale-[1.02] object-cover transition-transform duration-[1400ms] ease-[var(--ease-enter)] group-hover:scale-[1.07]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <p className="absolute bottom-5 start-6 end-6 flex items-center justify-between text-[13px] tracking-[0.06em] text-ink-0/85">
                  <span>{product.size}</span>
                  <span>{t("cash_on_delivery")}</span>
                </p>
              </div>
              <Seal save={savePct} t={t} />
            </Link>
          </Reveal>
        </div>
      </div>
    </ShrinkHero>
  );
}

/** The same package as one slim strip, so the products on the shop page start near the top. */
export function PackageStrip({ product, label, t }: { product: Product; label: string; t: T }) {
  const save = product.oldPrice && product.oldPrice > product.price ? product.oldPrice - product.price : 0;
  const href = `/product/${product.slug}`;
  return (
    <section className="container-site pt-10">
      <div className="tone-fixed velvet relative isolate flex items-stretch overflow-hidden rounded-[var(--radius-card)] text-ink-0">
        <Link href={href} className="relative block w-[34%] shrink-0 overflow-hidden sm:w-64 lg:w-80" tabIndex={-1} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.images[0]} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </Link>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-x-10 gap-y-4 p-4 sm:p-6 lg:px-10 lg:py-8">
          <div className="min-w-0 max-w-md">
            <p className="text-sm text-gold-300">{label}</p>
            <h2 className="mt-1 font-display text-[21px] leading-tight text-ink-0 sm:text-[26px] lg:text-[32px]">
              <Link href={href}>{product.name.replace(/\s*\([^)]*\)\s*$/, "")}</Link>
            </h2>
            <p className="mt-1.5 hidden text-[15px] leading-relaxed text-ink-0/72 sm:block">{product.short}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <div>
              <p className="font-display text-[24px] leading-none sm:text-[28px]">{formatPrice(product.price)}</p>
              {save ? <p className="mt-1.5 text-sm text-gold-300">{t("save_amount", { amount: formatPrice(save) })}</p> : null}
            </div>
            <AddPackageButton line={{ slug: product.slug, name: product.name, size: product.size, price: product.price, image: product.images[0] }} small soldOut={product.stock <= 0} />
          </div>
        </div>
      </div>
    </section>
  );
}
