"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { toLite } from "@/lib/lite";
import { Price } from "./price";
import { DealCountdown } from "./deal-countdown";
import { QuickAddButton, WishlistButton } from "./card-actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const lite = toLite(product);
  const lowStock = product.stock > 0 && product.stock <= 3;
  const { t, href } = useI18n();
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-0.5 hover:border-accent/50">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
        {product.images[0] && (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
          {product.dealEndsAt && <DealCountdown endsAt={product.dealEndsAt} compact />}
          {product.condition !== "new" && (
            <span className="rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-medium text-white">
              {t.conditions[product.condition]}
            </span>
          )}
        </div>
        <WishlistButton product={lite} className="absolute right-2 top-2 z-10" />
        {product.stock <= 0 && (
          <div className="absolute inset-0 grid place-items-center bg-black/55 text-sm font-semibold text-white">
            {t.product.soldOut}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{product.brand}</p>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug">
          {/* The link covers the whole card; buttons sit above it. */}
          <Link href={href(`/product/${product.slug}`)} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {lowStock && <p className="text-[11px] font-medium text-warning">{fmt(t.product.onlyLeft, { n: product.stock })}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <Price price={product.price} compareAt={product.compareAtPrice} size="sm" />
          <div className="relative z-10">
            <QuickAddButton product={lite} />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="skeleton aspect-[4/3]" />
          <div className="space-y-2 p-3">
            <div className="skeleton h-3 w-1/3 rounded" />
            <div className="skeleton h-4 w-4/5 rounded" />
            <div className="skeleton h-5 w-1/2 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
