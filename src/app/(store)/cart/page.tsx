import { CartPageView } from "@/components/Checkout";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Cart" }]} />
      <h1 className="text-h1 mb-8 mt-4">Your Cart</h1>
      <CartPageView />
    </div>
  );
}
