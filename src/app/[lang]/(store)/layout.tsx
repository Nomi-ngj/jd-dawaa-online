import { Suspense } from "react";
import { getConcerns } from "@/lib/content";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { CartDrawer } from "@/components/CartDrawer";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Analytics } from "@/components/Analytics";
import { getSettings } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";

// Store pages are kept ready-made and refreshed whenever products, settings or translations change (see lib/cache.ts).
// Anything personal (the signed-in customer, the cart) is loaded in the browser, so it never ends up in the cache.
export const revalidate = 3600;

export default async function StoreLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  await getSettings();
  const t = await getT(lang);
  return (
    <StoreProvider>
        <Suspense>
          <PageTransition />
        </Suspense>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[800] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          {t("skip_to_content")}
        </a>
        <SmoothScroll />
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer t={t} concerns={await getConcerns()} />
        <CartDrawer />
        <FloatingWhatsApp />
        <Analytics />
    </StoreProvider>
  );
}
