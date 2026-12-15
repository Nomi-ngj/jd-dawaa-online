"use client";

import { usePathname } from "next/navigation";
import { waLink } from "@/lib/catalog";
import { WhatsAppIcon } from "./Icon";

export function FloatingWhatsApp() {
  const path = usePathname();
  // keep clear of the sticky "Add to Cart" bar on small screens
  const raise = path.startsWith("/product/");
  return (
    <a
      href={waLink("Assalam o Alaikum, I'd like some help choosing a product.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className={`group fixed right-5 z-[150] flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-ink shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95 ${raise ? "bottom-24 md:bottom-5" : "bottom-5"}`}
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp opacity-20 motion-reduce:hidden" />
      <WhatsAppIcon size={28} />
    </a>
  );
}
