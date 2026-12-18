import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { DiscoverFeed } from "@/components/discover-feed";
import { alternates, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.meta.discoverTitle, description: t.meta.discoverDescription, alternates: alternates(locale, "/discover") };
}

export default async function DiscoverPage() {
  const products = await getProducts({ sort: "popular", limit: 60 });
  return <DiscoverFeed products={products.filter((p) => p.images.length > 0)} />;
}
