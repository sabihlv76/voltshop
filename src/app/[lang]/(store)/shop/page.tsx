import type { Metadata } from "next";
import { Suspense } from "react";
import { categories } from "@/lib/config";
import { alternates, getT } from "@/i18n/server";
import { fmt } from "@/i18n/config";
import { categoryLabel } from "@/i18n/dictionaries";
import { localizeProduct } from "@/i18n/products";
import { getProducts, type ProductQuery } from "@/lib/products";
import { InfiniteGrid } from "@/components/infinite-grid";
import { ProductGridSkeleton } from "@/components/product-card";
import { ShopFilters } from "@/components/shop-filters";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.meta.shopTitle, description: t.meta.shopDescription, alternates: alternates(locale, "/shop") };
}

export default function ShopPage(props: PageProps<"/[lang]/shop">) {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5">
      <Suspense fallback={<div className="skeleton h-24 rounded-2xl" />}>
        <ShopFilters />
      </Suspense>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

const SORTS = ["new", "price-asc", "price-desc", "popular"] as const;

async function Results({ searchParams }: Pick<PageProps<"/[lang]/shop">, "searchParams">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const category = one(sp.category);
  const q = one(sp.q).slice(0, 80);
  const sort = one(sp.sort) as ProductQuery["sort"];
  const query: ProductQuery = {
    category: categories.some((c) => c.slug === category) ? category : undefined,
    q: q || undefined,
    sort: SORTS.includes(sort as (typeof SORTS)[number]) ? sort : "new",
  };
  const { t, locale } = await getT();
  const products = (await getProducts(query)).map((p) => localizeProduct(p, locale));
  const heading = q ? fmt(t.shop.resultsFor, { q }) : query.category ? categoryLabel(t, query.category) : t.shop.allProducts;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-bold tracking-tight">{heading}</h1>
        <p className="text-sm text-muted">{fmt(t.shop.items, { n: products.length })}</p>
      </div>
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          {t.shop.empty}
        </div>
      ) : (
        <InfiniteGrid key={JSON.stringify(query)} products={products} />
      )}
    </section>
  );
}
