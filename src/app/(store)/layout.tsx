import { Suspense } from "react";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { CartDrawer } from "@/components/CartDrawer";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { getProducts } from "@/lib/queries";
import { currentCustomer, getBalance } from "@/lib/customer";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();
  const me = await currentCustomer();
  const account = me ? { firstName: me.firstName, points: (await getBalance(me.id)).available } : null;
  const nav = products.map((p) => ({ slug: p.slug, name: p.name, category: p.category, image: p.images[0] ?? "", price: p.price }));
  return (
    <StoreProvider>
        <Suspense>
          <PageTransition />
        </Suspense>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[800] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <SmoothScroll />
        <Header products={nav} account={account} />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer />
        <CartDrawer />
        <FloatingWhatsApp />
    </StoreProvider>
  );
}
