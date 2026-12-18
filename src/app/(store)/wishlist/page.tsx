"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { actions, useStore } from "@/lib/client-store";
import { Price } from "@/components/price";
import { QuickAddButton } from "@/components/card-actions";

export default function WishlistPage() {
  const items = useStore((s) => s.wishlist);
  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="mb-4 font-display text-2xl font-bold">Saved for later</h1>
      {items.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-border py-20 text-center text-muted">
          <Heart className="size-8" />
          <p>Tap the heart on any product, or double-tap in Discover, to save it here.</p>
          <Link href="/discover" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white">
            Open Discover
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((p) => (
            <li key={p.id} className="flex gap-3 rounded-2xl border border-border bg-surface p-3">
              <Link href={`/product/${p.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                {p.image && <Image src={p.image} alt={p.name} fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="text-[11px] uppercase tracking-wider text-muted">{p.brand}</p>
                <Link href={`/product/${p.slug}`} className="line-clamp-2 text-sm font-medium">
                  {p.name}
                </Link>
                <div className="mt-auto flex items-end justify-between gap-2">
                  <Price price={p.price} compareAt={p.compareAtPrice} size="sm" />
                  <div className="flex gap-1">
                    <button aria-label="Remove" onClick={() => actions.toggleWishlist(p)} className="grid size-9 place-items-center text-muted hover:text-deal">
                      <Trash2 className="size-4" />
                    </button>
                    <QuickAddButton product={p} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
