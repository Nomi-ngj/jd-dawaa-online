"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Icon } from "@/components/Icon";

const items = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/orders", label: "Orders", icon: "box" },
  { href: "/admin/products", label: "Products", icon: "grid" },
  { href: "/admin/customers", label: "Customers & Points", icon: "user" },
  { href: "/admin/consultations", label: "Consultations", icon: "chat" },
  { href: "/admin/messages", label: "Messages", icon: "mail" },
  { href: "/admin/emails", label: "Email", icon: "mail" },
  { href: "/admin/settings", label: "Appearance & Settings", icon: "sparkle" },
  { href: "/admin/languages", label: "Languages", icon: "globe" },
  { href: "/admin/reviews", label: "Reviews", icon: "star" },
  { href: "/admin/articles", label: "Articles", icon: "sparkle" },
  { href: "/admin/remedies", label: "Remedies", icon: "leaf" },
  { href: "/admin/questions", label: "Questions", icon: "chat" },
  { href: "/admin/translations", label: "Translations", icon: "edit" },
  { href: "/admin/seo", label: "Search engines", icon: "search" },
  { href: "/admin/analytics", label: "Analytics", icon: "bolt" },
  { href: "/admin/account", label: "Account & security", icon: "lock" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
      {items.map((i) => {
        const on = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={`relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${on ? "text-white" : "text-ink-300 hover:text-white"}`}>
            {on ? <motion.span layoutId="admin-nav" className="absolute inset-0 rounded-lg bg-ink-700" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
            <span className="relative flex items-center gap-3"><Icon name={i.icon} size={18} /> {i.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
