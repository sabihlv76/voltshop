"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { actions, cartSubtotal, useStore } from "@/lib/client-store";
import { formatPrice } from "@/lib/format";
import { store } from "@/lib/config";
import { Stepper } from "@/components/add-to-cart";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export default function CartPage() {
  const cart = useStore((s) => s.cart);
  const subtotal = useStore(cartSubtotal);
  const toFree = store.freeDeliveryFrom - subtotal;
  const { t, href } = useI18n();

  if (cart.length === 0) {
    return (
      <div className="mx-auto grid max-w-md place-items-center gap-4 px-4 py-24 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-surface-2">
          <ShoppingBag className="size-7 text-muted" />
        </span>
        <h1 className="font-display text-2xl font-bold">{t.cart.emptyTitle}</h1>
        <p className="text-muted">{t.cart.emptyText}</p>
        <div className="flex gap-2">
          <Link href={href("/discover")} className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
            {t.home.startScrolling}
          </Link>
          <Link href={href("/shop")} className="rounded-full border border-border px-5 py-3 text-sm font-semibold">
            {t.cart.shopAll}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1fr_340px]">
      <section className="space-y-3">
        <h1 className="font-display text-2xl font-bold">{t.cart.title}</h1>
        {toFree > 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-3 text-sm">
            <p className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-accent" /> <span>{fmt(t.cart.toFree, { amount: formatPrice(toFree) })}</span>
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (subtotal / store.freeDeliveryFrom) * 100)}%` }} />
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-2 rounded-2xl bg-success/10 p-3 text-sm font-medium text-success">
            <Truck className="size-4" /> {t.cart.freeDelivery}
          </p>
        )}
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {cart.map((item) => (
            <li key={item.id} className="flex gap-3 p-3">
              <Link href={href(`/product/${item.slug}`)} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface-2">
                {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <Link href={href(`/product/${item.slug}`)} className="line-clamp-2 text-sm font-medium">
                  {item.name}
                </Link>
                <p className="price text-sm font-bold">{formatPrice(item.price)}</p>
                <div className="mt-auto flex items-center justify-between">
                  <Stepper qty={item.qty} setQty={(n) => actions.setQty(item.id, n)} max={item.stock} small />
                  <button
                    aria-label={fmt(t.cart.remove, { name: item.name })}
                    onClick={() => actions.removeFromCart(item.id)}
                    className="p-2 text-muted hover:text-deal"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <aside className="h-fit space-y-3 rounded-2xl border border-border bg-surface p-4 lg:sticky lg:top-20 lg:mt-11">
        <div className="flex justify-between text-sm">
          <span className="text-muted">{t.cart.subtotal}</span>
          <span className="price font-semibold">{formatPrice(subtotal)}</span>
        </div>
        <p className="text-xs text-muted">{t.cart.deliveryAtCheckout}</p>
        <Link
          href={href("/checkout")}
          className="block rounded-xl bg-accent py-3.5 text-center font-semibold text-white shadow-lg shadow-accent/30 hover:bg-accent-hover"
        >
          {t.cart.checkout}
        </Link>
        <p className="text-center text-xs text-muted">{t.cart.methods}</p>
      </aside>
    </div>
  );
}
