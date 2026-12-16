import Link from "next/link";
import { CATEGORIES, S, waLink, categoryHref } from "@/lib/catalog";
import { Icon, WhatsAppIcon } from "./Icon";
import { NewsletterForm } from "./forms";

export function Footer() {
  const c = S().contact;
  const socials = [
    { k: "Facebook", url: c.facebook },
    { k: "Instagram", url: c.instagram },
    { k: "YouTube", url: c.youtube },
    { k: "TikTok", url: c.tiktok },
  ].filter((s) => s.url);
  const cols = [
    { title: "Shop", links: [{ href: "/shop", label: "All products" }, ...CATEGORIES.map((x) => ({ href: (x.slug ? categoryHref(x.slug) : "/shop"), label: x.name }))] },
    { title: "Help", links: [{ href: "/track-order", label: "Track an order" }, { href: "/shipping-returns", label: "Shipping & returns" }, { href: "/faq", label: "Questions" }, { href: "/contact", label: "Contact us" }, { href: "/account", label: "My account" }] },
    { title: "JD", links: [{ href: "/about", label: "Our story" }, { href: "/consult", label: "Ask a hakeem" }, { href: "/concern/hair-fall", label: "Remedies" }, { href: "/blog", label: "Journal" }] },
  ];
  return (
    <footer className="tone-fixed bg-ink-800 text-ink-0">
      <div className="container-site grid gap-12 border-b border-ink-0/10 py-20 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <p className="max-w-xl font-display text-[clamp(2rem,1.4rem+2.2vw,3.5rem)] leading-[1.05] tracking-[-0.03em]">Pure oils and honest advice, delivered across Pakistan.</p>
        </div>
        <div>
          <p className="mb-4 text-ink-0/70">Get herbal tips and early offers on WhatsApp — one or two messages a month.</p>
          <NewsletterForm dark />
        </div>
      </div>
      <div className="container-site grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.3fr]">
        {cols.map((col) => (
          <div key={col.title}>
            <p className="mb-5 text-sm text-ink-0/50">{col.title}</p>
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
        <div>
          <p className="mb-5 text-sm text-ink-0/50">Talk to us</p>
          <ul className="space-y-3 text-[15px] text-ink-0/85">
            <li>
              <a href={waLink("Assalam o Alaikum")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-ink-0">
                <WhatsAppIcon size={18} className="text-whatsapp" /> {c.phoneDisplay}
              </a>
            </li>
            {c.email ? (
              <li>
                <a href={`mailto:${c.email}`} className="flex items-center gap-2.5 hover:text-ink-0"><Icon name="mail" size={18} className="text-gold-300" /> {c.email}</a>
              </li>
            ) : null}
            <li className="flex items-center gap-2.5"><Icon name="clock" size={18} className="text-gold-300" /> {c.hours}</li>
            <li className="flex items-start gap-2.5"><Icon name="pin" size={18} className="mt-1 shrink-0 text-gold-300" /> {c.address}</li>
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
      <div className="container-site flex flex-wrap items-center justify-between gap-4 border-t border-ink-0/10 py-8 text-[13px] text-ink-0/50">
        <p>© {new Date().getFullYear()} JD Dawaa Online. Herbal products support wellbeing and are not a substitute for medical advice.</p>
        <p>Pay by Cash on Delivery, JazzCash, Easypaisa or bank transfer</p>
      </div>
    </footer>
  );
}
