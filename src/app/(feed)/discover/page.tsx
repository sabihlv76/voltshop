import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { DiscoverFeed } from "@/components/discover-feed";

export const metadata: Metadata = {
  title: "Discover",
  description: "Swipe through the latest phones, laptops and gadgets in Rwanda.",
};

export default async function DiscoverPage() {
  const products = await getProducts({ sort: "popular", limit: 60 });
  return <DiscoverFeed products={products.filter((p) => p.images.length > 0)} />;
}
