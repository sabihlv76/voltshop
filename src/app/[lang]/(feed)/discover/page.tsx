import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { DiscoverFeed } from "@/components/discover-feed";
import { alternates, getLocale, getT } from "@/i18n/server";
import { localizeProduct } from "@/i18n/products";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.meta.discoverTitle, description: t.meta.discoverDescription, alternates: alternates(locale, "/discover") };
}

export default async function DiscoverPage() {
  const locale = await getLocale();
  const products = (await getProducts({ sort: "popular", limit: 60 })).map((p) => localizeProduct(p, locale));
  return <DiscoverFeed products={products.filter((p) => p.images.length > 0)} />;
}
