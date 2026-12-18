"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import { useI18n } from "@/i18n/client";
import { ProductCard } from "./product-card";

/** Reveals products in batches as the shopper scrolls (feels endless, stays fast). */
export function InfiniteGrid({ products, batch = 12 }: { products: Product[]; batch?: number }) {
  const [count, setCount] = useState(batch);
  const sentinel = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) setCount((c) => Math.min(c + batch, products.length));
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [batch, products.length]);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {products.slice(0, count).map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
      {count < products.length ? (
        <div ref={sentinel} className="py-8 text-center text-sm text-muted">
          {t.shop.loadingMore}
        </div>
      ) : (
        products.length > batch && <p className="py-8 text-center text-sm text-muted">{t.shop.seenAll}</p>
      )}
    </>
  );
}
