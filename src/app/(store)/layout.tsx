import { Suspense } from "react";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { CartDrawer } from "@/components/CartDrawer";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getSettings } from "@/lib/settings";

// Store pages are kept ready-made and refreshed whenever products or settings change (see lib/cache.ts).
// Anything personal (the signed-in customer, the cart) is loaded in the browser, so it never ends up in the cache.
export const revalidate = 3600;

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  await getSettings();
  return (
    <StoreProvider>
        <Suspense>
          <PageTransition />
        </Suspense>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[800] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <SmoothScroll />
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer />
        <CartDrawer />
        <FloatingWhatsApp />
    </StoreProvider>
  );
}
