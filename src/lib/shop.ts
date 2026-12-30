import type { Product } from "./types";
import type { ShopProduct } from "@/components/ShopView";
import type { CardProduct } from "@/components/ProductCard";

export function toCard(p: Product): CardProduct {
  return { slug: p.slug, name: p.name, short: p.short, size: p.size, price: p.price, oldPrice: p.oldPrice, images: p.images, badge: p.badge, rating: p.rating, reviews: p.reviews, stock: p.stock, soon: p.soon, category: p.category };
}

export function toShop(p: Product): ShopProduct {
  return { slug: p.slug, name: p.name, short: p.short, size: p.size, price: p.price, oldPrice: p.oldPrice, images: p.images, badge: p.badge, rating: p.rating, reviews: p.reviews, stock: p.stock, soon: p.soon, category: p.category, concerns: p.concerns };
}
