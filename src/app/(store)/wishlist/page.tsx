import { getProducts } from "@/lib/queries";
import { toShop } from "@/lib/shop";
import { WishlistView } from "@/components/WishlistView";
import { Breadcrumb } from "@/components/ui";

export const metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const products = await getProducts();
  return (
    <div className="container-site section pt-8">
      <Breadcrumb items={[{ href: "/", label: "Home" }, { label: "Wishlist" }]} />
      <h1 className="text-h1 mb-8 mt-4">Your Wishlist</h1>
      <WishlistView products={products.map(toShop)} />
    </div>
  );
}
