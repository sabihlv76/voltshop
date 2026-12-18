"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { cartSubtotal, useStore } from "@/lib/client-store";
import { deliveryZones, paymentMethods, store } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { placeOrder, type CheckoutState } from "./actions";

const input =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-accent";

export function CheckoutForm() {
  const cart = useStore((s) => s.cart);
  const subtotal = useStore(cartSubtotal);
  const [zone, setZone] = useState<string>("kigali");
  const [payment, setPayment] = useState<string>("mtn_momo");
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const fe = state.fieldErrors ?? {};
  const v = state.values ?? {};
  const { t, locale, href } = useI18n();
  const c = t.checkout;

  const zoneFee = deliveryZones.find((z) => z.id === zone)?.fee ?? 0;
  const delivery = subtotal >= store.freeDeliveryFrom ? 0 : zoneFee;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">{c.nothing}</h1>
        <Link href={href("/shop")} className="mt-4 inline-block rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
          {c.goShopping}
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="mx-auto grid max-w-5xl gap-6 px-4 py-6 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="lang" value={locale} />
      <input type="hidden" name="items" value={JSON.stringify(cart.map((i) => ({ id: i.id, qty: i.qty })))} />
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">{c.title}</h1>

        <fieldset className="space-y-3">
          <legend className="mb-2 font-display font-semibold">{c.details}</legend>
          <Field label={c.fullName} error={fe.name}>
            <input name="name" defaultValue={v.name} required autoComplete="name" className={input} placeholder={c.namePlaceholder} />
          </Field>
          <Field label={c.phone} error={fe.phone}>
            <input name="phone" defaultValue={v.phone} required type="tel" inputMode="tel" autoComplete="tel" className={input} placeholder="078 123 4567" />
          </Field>
          <Field label={c.email} error={fe.email}>
            <input name="email" defaultValue={v.email} type="email" autoComplete="email" className={input} placeholder="you@example.com" />
          </Field>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2 font-display font-semibold">{c.delivery}</legend>
          <div className="grid gap-2">
            {deliveryZones.map((z) => (
              <Option key={z.id} name="zone" value={z.id} checked={zone === z.id} onChange={() => setZone(z.id)}>
                <span className="flex-1">{c.zones[z.id]}</span>
                <span className="price text-sm font-semibold">
                  {z.fee === 0 || subtotal >= store.freeDeliveryFrom ? c.free : formatPrice(z.fee)}
                </span>
              </Option>
            ))}
          </div>
          {zone !== "pickup" && (
            <Field label={c.address} error={fe.address}>
              <textarea
                name="address"
                defaultValue={v.address}
                rows={2}
                autoComplete="street-address"
                className={input}
                placeholder={c.addressPlaceholder}
              />
            </Field>
          )}
          <Field label={c.notes}>
            <input name="notes" defaultValue={v.notes} className={input} placeholder={c.notesPlaceholder} />
          </Field>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2 font-display font-semibold">{c.payment}</legend>
          <div className="grid gap-2">
            {paymentMethods.map((p) => (
              <Option key={p.id} name="payment" value={p.id} checked={payment === p.id} onChange={() => setPayment(p.id)}>
                <span className="flex-1">
                  <span className="block font-medium">{c.methods[p.id].name}</span>
                  <span className="block text-xs text-muted">{c.methods[p.id].hint}</span>
                </span>
              </Option>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-border bg-surface p-4 lg:sticky lg:top-20">
        <h2 className="font-display font-semibold">{c.summary}</h2>
        <ul className="space-y-3">
          {cart.map((i) => (
            <li key={i.id} className="flex items-center gap-3 text-sm">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                <span className="absolute right-0 top-0 rounded-bl-md bg-black/70 px-1 text-[10px] text-white">×{i.qty}</span>
              </div>
              <span className="line-clamp-2 flex-1">{i.name}</span>
              <span className="price font-medium">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1.5 border-t border-border pt-3 text-sm">
          <Row label={c.subtotal} value={formatPrice(subtotal)} />
          <Row label={c.deliveryFee} value={delivery === 0 ? c.free : formatPrice(delivery)} />
          <div className="flex justify-between pt-1 text-base font-bold">
            <span>{c.total}</span>
            <span className="price font-display">{formatPrice(subtotal + delivery)}</span>
          </div>
        </div>
        {state.error && <p className="rounded-xl bg-deal/10 p-3 text-sm text-deal">{state.error}</p>}
        <button
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 font-semibold text-white shadow-lg shadow-accent/30 hover:bg-accent-hover disabled:opacity-70"
        >
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-4" />}
          {pending ? c.placing : fmt(c.place, { total: formatPrice(subtotal + delivery) })}
        </button>
        <p className="text-center text-xs text-muted">{c.finalNote}</p>
      </aside>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm text-muted">{label}</span>
      {children}
      {error && <span className="block text-xs text-deal">{error}</span>}
    </label>
  );
}

function Option({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition ${
        checked ? "border-accent bg-accent/10" : "border-border bg-surface hover:border-muted"
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="accent-[var(--accent)]" />
      {children}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className="price">{value}</span>
    </div>
  );
}
