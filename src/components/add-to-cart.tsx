"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Zap } from "lucide-react";
import { actions, type ProductLite } from "@/lib/client-store";
import { formatPrice } from "@/lib/format";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { toast } from "./toast";

export function AddToCart({ product }: { product: ProductLite }) {
  const [qty, setQty] = useState(1);
  const router = useRouter();
  const { t, href } = useI18n();
  const soldOut = product.stock <= 0;

  // Counts product views (used to time the "install app" prompt).
  useEffect(() => {
    actions.trackView();
  }, [product.id]);

  if (soldOut) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-4 text-center text-sm text-muted">
        {t.product.soldOutNotice}
      </div>
    );
  }

  const add = () => {
    actions.addToCart(product, qty);
    toast(fmt(t.product.addedQty, { n: qty }));
  };

  return (
    <>
      <div className="hidden items-center gap-3 md:flex">
        <Stepper qty={qty} setQty={setQty} max={product.stock} />
        <button
          onClick={add}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-accent py-3.5 font-semibold text-accent transition hover:bg-accent/10"
        >
          <ShoppingBag className="size-5" /> {t.product.addToCart}
        </button>
        <button
          onClick={() => {
            add();
            router.push(href("/checkout"));
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 font-semibold text-white shadow-lg shadow-accent/30 transition hover:bg-accent-hover"
        >
          <Zap className="size-5" /> {t.product.buyNow}
        </button>
      </div>

      {/* Sticky buy bar on phones, above the tab bar */}
      <div className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-40 border-t border-border bg-bg/95 p-3 backdrop-blur-xl md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">{product.name}</p>
            <p className="price font-display font-bold">{formatPrice(product.price * qty)}</p>
          </div>
          <Stepper qty={qty} setQty={setQty} max={product.stock} small />
          <button
            onClick={add}
            className="max-w-[45%] rounded-xl bg-accent px-4 py-3 text-sm font-semibold leading-tight text-white shadow-lg shadow-accent/30 active:scale-95"
          >
            {t.product.addToCart}
          </button>
        </div>
      </div>
    </>
  );
}

export function Stepper({
  qty,
  setQty,
  max,
  small = false,
}: {
  qty: number;
  setQty: (n: number) => void;
  max: number;
  small?: boolean;
}) {
  const btn = small ? "size-8" : "size-11";
  const { t } = useI18n();
  return (
    <div className="flex items-center rounded-xl border border-border bg-surface">
      <button aria-label={t.product.decrease} className={`${btn} grid place-items-center text-muted hover:text-text`} onClick={() => setQty(Math.max(1, qty - 1))}>
        <Minus className="size-4" />
      </button>
      <span className="price w-6 text-center text-sm font-semibold">{qty}</span>
      <button aria-label={t.product.increase} className={`${btn} grid place-items-center text-muted hover:text-text`} onClick={() => setQty(Math.min(max, qty + 1))}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}
