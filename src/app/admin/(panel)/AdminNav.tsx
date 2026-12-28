"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

type Item = { href: string; label: string; icon: string };
const groups: { title: string; items: Item[] }[] = [
  {
    title: "Every day",
    items: [
      { href: "/admin", label: "Dashboard", icon: "dashboard" },
      { href: "/admin/orders", label: "Orders", icon: "box" },
      { href: "/admin/products", label: "Products", icon: "grid" },
      { href: "/admin/consultations", label: "Consultations", icon: "leaf" },
      { href: "/admin/messages", label: "Messages", icon: "chat" },
      { href: "/admin/customers", label: "Customers & Points", icon: "user" },
      { href: "/admin/offers", label: "Offer emails", icon: "mail" },
      { href: "/admin/reviews", label: "Reviews", icon: "star" },
      { href: "/admin/analytics", label: "Analytics", icon: "bolt" },
    ],
  },
  {
    title: "Website content",
    items: [
      { href: "/admin/articles", label: "Articles", icon: "edit" },
      { href: "/admin/remedies", label: "Remedies", icon: "drop" },
      { href: "/admin/questions", label: "Questions", icon: "chat" },
      { href: "/admin/translations", label: "Translations", icon: "globe" },
      { href: "/admin/languages", label: "Languages", icon: "globe" },
    ],
  },
  {
    title: "Setup",
    items: [
      { href: "/admin/settings", label: "Appearance & Settings", icon: "sparkle" },
      { href: "/admin/emails", label: "Email", icon: "mail" },
      { href: "/admin/seo", label: "Search engines", icon: "search" },
      { href: "/admin/account", label: "Account & security", icon: "lock" },
    ],
  },
];
const quick = groups[0].items.slice(0, 3);

export function AdminNav({ todo }: { todo: Record<string, number> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const isOn = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  const here = groups.flatMap((g) => g.items).find((i) => isOn(i.href));

  const link = (i: Item, compact?: boolean) => {
    const on = isOn(i.href);
    const n = todo[i.href];
    return (
      <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={`flex items-center gap-3 rounded-lg text-sm font-medium transition-colors ${compact ? "h-11 shrink-0 gap-2 px-2.5" : "min-h-11 px-3 lg:min-h-[33px]"} ${on ? "bg-ink-700 text-white" : "text-ink-300 hover:bg-ink-700/50 hover:text-white"}`}>
        {compact ? null : <Icon name={i.icon} size={17} className="shrink-0" />}
        <span className="flex-1">{i.label}</span>
        {n ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold-500 px-1.5 text-[11px] font-semibold tabular-nums text-on-accent" aria-label={`${n} waiting`}>{n}</span> : null}
      </Link>
    );
  };

  return (
    <>
      {/* phones and tablets: the three daily pages, everything else behind Menu */}
      <div className="flex items-center gap-1 px-3 pb-3 lg:hidden">
        {quick.map((i) => link(i, true))}
        <button type="button" aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen(!open)} className={`ms-auto flex h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium ${open || (here && !quick.includes(here)) ? "bg-ink-700 text-white" : "text-ink-300"}`}>
          <Icon name={open ? "close" : "menu"} size={18} /> <span className="max-[409px]:sr-only">Menu</span>
        </button>
      </div>
      <nav id="admin-menu" aria-label="Admin" className={`${open ? "grid" : "hidden"} gap-x-4 gap-y-5 px-3 pb-5 sm:grid-cols-3 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-4 lg:overflow-y-auto`}>
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-xs text-ink-400">{g.title}</p>
            <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-1">{g.items.map((i) => link(i))}</div>
          </div>
        ))}
      </nav>
    </>
  );
}
