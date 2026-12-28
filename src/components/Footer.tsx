import Link from "./Link";
import { S, waLink } from "@/lib/catalog";
import type { Concern } from "@/lib/content";
import type { T } from "@/lib/i18n/core";
import { HideOn } from "./HideOn";
import { OffersForm } from "./forms";
import { Icon, WhatsAppIcon } from "./Icon";

export function Footer({ t, concerns }: { t: T; concerns: Pick<Concern, "slug">[] }) {
  const c = S().contact;
  const socials = [
    { k: "Facebook", url: c.facebook },
    { k: "Instagram", url: c.instagram },
    { k: "YouTube", url: c.youtube },
    { k: "TikTok", url: c.tiktok },
  ].filter((s) => s.url);
  const cols = [
    { title: t("footer_shop"), links: [{ href: "/shop", label: t("all_products") }, { href: "/mens-vitality", label: t("nav_mens_vitality") }, { href: "/motherhood", label: t("motherhood_care") }, { href: "/shop/bundles", label: t("packages_and_kits") }, { href: "/wishlist", label: t("wishlist") }] },
    { title: t("footer_hakeem"), links: [{ href: "/consult", label: t("book_a_hakeem") }, ...concerns.slice(0, 4).map((x) => ({ href: `/concern/${x.slug}`, label: t(`concern_${x.slug.replace(/-/g, "_")}_name`) })), { href: "/blog", label: t("journal") }] },
    { title: t("footer_help"), links: [{ href: "/track-order", label: t("track_an_order") }, { href: "/shipping-returns", label: t("shipping_and_returns") }, { href: "/privacy", label: t("privacy_policy") }, { href: "/faq", label: t("questions") }, { href: "/about", label: t("our_story") }, { href: "/contact", label: t("contact_us") }, { href: "/account", label: t("my_account") }] },
  ];
  return (
    <footer className="tone-fixed bg-[color-mix(in_oklab,var(--t-ink)_92%,var(--t-action))] text-ink-0">
      <HideOn paths={["/cart", "/checkout"]}>
      <div className="container-site grid gap-8 border-b border-ink-0/10 py-14 lg:py-20 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <p className="max-w-xl font-display text-[clamp(2rem,1.4rem+2.2vw,3.5rem)] leading-[1.05] tracking-[-0.015em]">{t("footer_ask_hakeem_first")}</p>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link href="/consult" className="inline-flex h-14 items-center gap-2.5 rounded-[var(--radius-btn)] bg-gold-500 px-8 text-[15px] tracking-[0.03em] text-on-accent transition-colors hover:bg-gold-300">
            <Icon name="leaf" size={18} /> {t("book_a_hakeem")}
          </Link>
          <a href={waLink(t("whatsapp_hakeem"))} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center gap-2.5 rounded-[var(--radius-btn)] border border-ink-0/25 px-7 text-[15px] text-ink-0 transition-colors hover:border-ink-0">
            <WhatsAppIcon size={18} className="text-whatsapp" /> <span dir="ltr">{c.phoneDisplay}</span>
          </a>
        </div>
      </div>
      <div className="container-site grid gap-6 border-b border-ink-0/10 py-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p className="font-display text-2xl">{t("offers_title")}</p>
          <p className="mt-2 text-[15px] text-ink-0/75">{t("offers_text")}</p>
        </div>
        <OffersForm />
      </div>
      <div className="container-site grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
        {cols.map((col) => (
          <div key={col.title}>
            <p className="mb-5 font-display text-[18px] text-gold-300">{col.title}</p>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="link-underline text-[15px] text-ink-0/85 hover:text-ink-0">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-1 max-sm:order-first">
          <p className="mb-5 font-display text-[18px] text-gold-300">{t("talk_to_us")}</p>
          <ul className="space-y-3 text-[15px] text-ink-0/85">
            <li>
              <a href={waLink(t("whatsapp_general"))} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ink-0">
                <WhatsAppIcon size={18} className="text-whatsapp" /> <span dir="ltr">{c.phoneDisplay}</span>
              </a>
            </li>
            {c.email ? (
              <li>
                <a href={`mailto:${c.email}`} className="flex items-center gap-2.5 hover:text-ink-0"><Icon name="mail" size={18} className="text-gold-300" /> {c.email}</a>
              </li>
            ) : null}
            <li className="flex items-center gap-2.5"><Icon name="clock" size={18} className="text-gold-300" /> {t("opening_hours")}</li>
            <li className="flex items-start gap-2.5"><Icon name="pin" size={18} className="mt-1 shrink-0 text-gold-300" /> {t("address")}</li>
          </ul>
          {socials.length ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a key={s.k} href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-full border border-ink-0/20 px-4 py-2 text-sm text-ink-0/80 transition-colors hover:border-ink-0 hover:text-ink-0">
                  {s.k}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      </HideOn>
      <div className="container-site flex flex-wrap items-center justify-between gap-4 border-t border-ink-0/10 py-8 text-[13px] text-ink-0/50">
        <p>{t("footer_copyright", { year: new Date().getFullYear() })}</p>
        <p>{t("footer_payment_methods")}</p>
      </div>
    </footer>
  );
}
