"use client";

import { usePathname } from "next/navigation";
import { S, waLink } from "@/lib/catalog";
import { useI18n } from "./I18nProvider";
import { WhatsAppIcon } from "./Icon";

export function FloatingWhatsApp() {
  const { t, path: strip } = useI18n();
  const path = strip(usePathname());
  // keep clear of the sticky "Add to Cart" bar on small screens
  const raise = path.startsWith("/product/");
  // on phones it would sit on top of the total and the form
  const paying = path === "/cart" || path === "/checkout";
  if (!S().whatsapp.showFloating) return null;
  return (
    <a
      href={waLink(t("whatsapp_floating"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("chat_on_whatsapp")}
      className={`group fixed end-5 z-[150] ${paying ? "hidden md:flex" : "flex"} h-12 w-12 items-center justify-center rounded-full md:h-14 md:w-14 bg-whatsapp text-whatsapp-ink shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 ${raise ? "bottom-22 md:bottom-5" : "bottom-5"}`}
    >
      <WhatsAppIcon size={26} />
    </a>
  );
}
