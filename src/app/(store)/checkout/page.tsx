import { CheckoutView } from "@/components/Checkout";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { href: "/cart", label: "Cart" }, { label: "Checkout" }]} />
      <h1 className="text-h1 mb-2 mt-4">Checkout</h1>
      <p className="mb-8 text-ink-500">No account needed. Pay with Cash on Delivery or mobile wallet.</p>
      <CheckoutView />
    </div>
  );
}
