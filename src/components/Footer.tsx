import Link from "next/link";
import { CATEGORIES, WHATSAPP_DISPLAY, waLink } from "@/lib/catalog";
import { Icon, WhatsAppIcon } from "./Icon";
import { LeafDecor } from "./ui";

export function Footer() {
  const cols = [
    { title: "Shop", links: [{ href: "/shop", label: "All Products" }, ...CATEGORIES.map((c) => ({ href: c.slug === "mens-vitality" ? "/mens-vitality" : `/shop/${c.slug}`, label: c.name }))] },
    { title: "Customer Care", links: [{ href: "/track-order", label: "Track Order" }, { href: "/shipping-returns", label: "Shipping & Returns" }, { href: "/faq", label: "FAQs" }, { href: "/contact", label: "Contact Us" }] },
    { title: "Company", links: [{ href: "/about", label: "About JD" }, { href: "/blog", label: "Herbal Wisdom" }, { href: "/consult", label: "Consult a Hakeem" }, { href: "/concern/hair-fall", label: "Remedies by Concern" }] },
  ];
  return (
    <footer className="relative overflow-hidden bg-ink-800 text-ink-100">
      <LeafDecor className="absolute -right-10 -top-10 h-72 w-72 text-gold-500/10" />
      <div className="container-site relative grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 font-display text-lg font-bold text-white">JD</span>
            <span className="font-display text-xl font-bold text-white">JD Dawaa Online</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">Pure herbal oils and traditional hakeemi remedies — prepared with care and delivered across Pakistan.</p>
          <div className="mt-5 flex gap-2">
            {["facebook", "instagram", "youtube"].map((s) => (
              <a key={s} href="#" aria-label={s} className="grid h-10 w-10 place-items-center rounded-full border border-ink-600 text-ink-200 transition-colors hover:border-gold-500 hover:text-gold-300">
                <span className="text-xs font-semibold uppercase">{s[0]}</span>
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-overline mb-4 text-gold-500">{c.title}</p>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="link-underline text-sm text-ink-200 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="text-overline mb-4 text-gold-500">Get in touch</p>
          <ul className="space-y-3 text-sm text-ink-200">
            <li>
              <a href={waLink("Assalam o Alaikum")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <WhatsAppIcon size={18} className="text-whatsapp" /> {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Icon name="phone" size={18} className="text-gold-500" /> {WHATSAPP_DISPLAY}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="clock" size={18} className="text-gold-500" /> Mon–Sat, 10am – 8pm
            </li>
            <li className="flex items-start gap-2">
              <Icon name="pin" size={18} className="mt-0.5 shrink-0 text-gold-500" /> Pakistan — nationwide delivery
            </li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-ink-700">
        <div className="container-site flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-ink-400">
          <div className="flex flex-wrap items-center gap-2">
            {["Cash on Delivery", "JazzCash", "Easypaisa", "Bank Transfer"].map((p) => (
              <span key={p} className="rounded-md border border-ink-600 px-2.5 py-1 font-medium text-ink-200">
                {p}
              </span>
            ))}
          </div>
          <p>© {new Date().getFullYear()} JD Dawaa Online. All rights reserved. Herbal products are not a substitute for medical advice.</p>
        </div>
      </div>
    </footer>
  );
}

