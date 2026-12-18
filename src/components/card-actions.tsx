"use client";

import { Heart, Plus, GitCompareArrows } from "lucide-react";
import { actions, useStore, type ProductLite, MAX_COMPARE } from "@/lib/client-store";
import { toast } from "./toast";

export function WishlistButton({ product, className = "" }: { product: ProductLite; className?: string }) {
  const saved = useStore((s) => s.wishlist.some((i) => i.id === product.id));
  return (
    <button
      type="button"
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        actions.toggleWishlist(product);
        toast(saved ? "Removed from wishlist" : "Saved to wishlist");
      }}
      className={`grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 ${className}`}
    >
      <Heart key={String(saved)} className={`size-4.5 ${saved ? "animate-pop fill-deal text-deal" : ""}`} />
    </button>
  );
}

export function CompareButton({ product, className = "" }: { product: ProductLite; className?: string }) {
  const on = useStore((s) => s.compare.some((i) => i.id === product.id));
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        const ok = actions.toggleCompare(product);
        if (!ok) toast(`You can compare up to ${MAX_COMPARE} products`, "error");
        else toast(on ? "Removed from compare" : "Added to compare");
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        on ? "border-accent bg-accent/15 text-accent" : "border-border text-muted hover:text-text"
      } ${className}`}
    >
      <GitCompareArrows className="size-3.5" />
      {on ? "Comparing" : "Compare"}
    </button>
  );
}

export function QuickAddButton({ product }: { product: ProductLite }) {
  const soldOut = product.stock <= 0;
  return (
    <button
      type="button"
      disabled={soldOut}
      aria-label={soldOut ? "Sold out" : `Add ${product.name} to cart`}
      onClick={(e) => {
        e.preventDefault();
        actions.addToCart(product);
        toast("Added to cart");
      }}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-contrast shadow-lg shadow-accent/30 transition hover:bg-accent-hover active:scale-95 disabled:bg-surface-2 disabled:text-muted disabled:shadow-none"
    >
      <Plus className="size-5" />
    </button>
  );
}
