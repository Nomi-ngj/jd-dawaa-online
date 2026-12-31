import type { Product } from "@/lib/types";
import { waLink } from "@/lib/catalog";
import { WhatsAppIcon, Icon } from "./Icon";
import { ButtonLink, btnClass } from "./ui";
import { Reveal } from "./motion";

/** Introduces a product that is on its way (switched to "Coming soon" in admin): its box, what it is for, and the hakeem. */
export function ComingSoonFeature({ p, t, dark }: { p: Product; t: (key: string, vars?: Record<string, string | number>) => string; dark?: boolean }) {
  return (
    <section className={`section ${dark ? "" : "bg-[color-mix(in_oklab,var(--t-action)_7%,var(--t-bg))]"}`}>
      <div className="container-site grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <Reveal className="overflow-hidden rounded-[var(--radius-banner)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.images[0]} alt={p.name} loading="lazy" className="aspect-square w-full object-cover" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className={`text-[15px] font-medium ${dark ? "text-gold-300" : "text-brand-500"}`}>{t("coming_soon")}</p>
          <h2 className={`mt-3 font-display text-[clamp(2.5rem,1.7rem+2.8vw,4.25rem)] leading-[1.05] tracking-[-0.015em] ${dark ? "text-gold-300" : ""}`}>{p.name}</h2>
          <p className={`mt-5 max-w-xl whitespace-pre-line text-[17px] leading-relaxed ${dark ? "text-ink-200" : "text-ink-600"}`}>{p.description}</p>
          <ul className="mt-6 space-y-3">
            {p.benefits.map((b) => (
              <li key={b} className={`flex items-center gap-3 text-[15.5px] ${dark ? "text-ink-100" : ""}`}>
                <Icon name="check" size={18} className={dark ? "text-gold-500" : "text-brand-500"} /> {b}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={waLink(t("ask_about_product", { name: p.name }))} target="_blank" rel="noopener noreferrer" className={btnClass("primary", "lg", dark ? "!bg-gold-500 !text-on-accent hover:!bg-gold-300 !shadow-none" : "")}>
              <WhatsAppIcon size={18} /> {t("ask_our_hakeem")}
            </a>
            <ButtonLink href={`/product/${p.slug}`} variant={dark ? "gold" : "ghost"} size="lg">{t("see_details")}</ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
