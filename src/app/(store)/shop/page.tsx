import type { Metadata } from "next";
import { Suspense } from "react";
import { categories, categoryName } from "@/lib/config";
import { getProducts, type ProductQuery } from "@/lib/products";
import { InfiniteGrid } from "@/components/infinite-grid";
import { ProductGridSkeleton } from "@/components/product-card";
import { ShopFilters } from "@/components/shop-filters";

export const metadata: Metadata = {
  title: "Shop all electronics",
  description: "Phones, laptops, audio, gaming and accessories with delivery across Rwanda.",
};

export default function ShopPage(props: PageProps<"/shop">) {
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

async function Results({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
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
  const products = await getProducts(query);
  const heading = q ? `Results for “${q}”` : query.category ? categoryName(query.category) : "All products";

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-bold tracking-tight">{heading}</h1>
        <p className="text-sm text-muted">{products.length} items</p>
      </div>
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          No products found. Try another search or category.
        </div>
      ) : (
        <InfiniteGrid key={JSON.stringify(query)} products={products} />
      )}
    </section>
  );
}
