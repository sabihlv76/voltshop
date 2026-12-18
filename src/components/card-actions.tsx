"use client";

import { Heart, Plus, GitCompareArrows } from "lucide-react";
import { actions, useStore, type ProductLite, MAX_COMPARE } from "@/lib/client-store";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { toast } from "./toast";

export function WishlistButton({ product, className = "" }: { product: ProductLite; className?: string }) {
  const saved = useStore((s) => s.wishlist.some((i) => i.id === product.id));
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={saved ? t.product.unsave : t.product.save}
      aria-pressed={saved}
      onClick={(e) => {
        e.preventDefault();
        actions.toggleWishlist(product);
        toast(saved ? t.product.removedToast : t.product.savedToast);
      }}
      className={`grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65 ${className}`}
    >
      <Heart key={String(saved)} className={`size-4.5 ${saved ? "animate-pop fill-deal text-deal" : ""}`} />
    </button>
  );
}

export function CompareButton({ product, className = "" }: { product: ProductLite; className?: string }) {
  const on = useStore((s) => s.compare.some((i) => i.id === product.id));
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        const ok = actions.toggleCompare(product);
        if (!ok) toast(fmt(t.product.compareMax, { n: MAX_COMPARE }), "error");
        else toast(on ? t.product.compareRemoved : t.product.compareAdded);
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
        on ? "border-accent bg-accent/15 text-accent" : "border-border text-muted hover:text-text"
      } ${className}`}
    >
      <GitCompareArrows className="size-3.5" />
      {on ? t.product.comparing : t.product.compare}
    </button>
  );
}

export function QuickAddButton({ product }: { product: ProductLite }) {
  const soldOut = product.stock <= 0;
  const { t } = useI18n();
  return (
    <button
      type="button"
      disabled={soldOut}
      aria-label={soldOut ? t.product.soldOut : fmt(t.product.addNamed, { name: product.name })}
      onClick={(e) => {
        e.preventDefault();
        actions.addToCart(product);
        toast(t.product.added);
      }}
      className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-contrast shadow-lg shadow-accent/30 transition hover:bg-accent-hover active:scale-95 disabled:bg-surface-2 disabled:text-muted disabled:shadow-none"
    >
      <Plus className="size-5" />
    </button>
  );
}
