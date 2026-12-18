import type { Product } from "./products";
import type { ProductLite } from "./client-store";

/** Trims a product down to what the browser needs for cart, wishlist and compare. */
export function toLite(p: Product): ProductLite {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    image: p.images[0] ?? null,
    stock: p.stock,
    specs: p.specs,
  };
}
