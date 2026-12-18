import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle, Smartphone } from "lucide-react";
import { getOrder } from "@/lib/orders";
import { paymentMethods, store } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { ClearCart } from "./clear-cart";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function OrderPage(props: PageProps<"/order/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-2xl skeleton rounded-3xl" />}>
      <OrderDetails params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function OrderDetails({ params, searchParams }: Pick<PageProps<"/order/[id]">, "params" | "searchParams">) {
  await connection(); // always read the latest order status
  const { id } = await params;
  const sp = await searchParams;
  const order = getOrder(id);
  if (!order) notFound();
  const paid = order.paymentStatus === "paid";
  const method = paymentMethods.find((m) => m.id === order.paymentMethod);
  const failed = sp.payment === "failed" && !paid;
  const wa = encodeURIComponent(`Hello ${store.name}, I placed order #${order.number}.`);

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-8">
      <ClearCart orderId={order.id} />
      <div className="space-y-2 text-center">
        <span className={`mx-auto grid size-16 place-items-center rounded-full ${paid ? "bg-success/15 text-success" : "bg-accent/15 text-accent"}`}>
          {paid ? <CheckCircle2 className="size-8" /> : <Clock className="size-8" />}
        </span>
        <h1 className="font-display text-2xl font-bold">
          {paid ? "Payment received, thank you!" : "Order placed, thank you!"}
        </h1>
        <p className="text-muted">
          Order <b className="price text-text">#{order.number}</b> · we&apos;ll call {order.phone} to confirm delivery.
        </p>
      </div>

      {failed && (
        <p className="rounded-2xl bg-deal/10 p-4 text-sm text-deal">
          The mobile money payment didn&apos;t go through. You can pay using the instructions below, or choose cash on delivery when we call.
        </p>
      )}

      {!paid && order.paymentMethod === "mtn_momo" && (
        <PayBox title="Pay with MTN MoMo">
          <p>
            Dial <b className="font-mono">*182*8*1*{store.momoPayCode}#</b> and pay{" "}
            <b className="price">{formatPrice(order.total)}</b> to <b>{store.momoAccountName}</b>.
          </p>
          <p className="text-muted">Use your order number #{order.number} as the reference if asked.</p>
        </PayBox>
      )}
      {!paid && order.paymentMethod === "airtel_money" && (
        <PayBox title="Pay with Airtel Money">
          <p>
            Send <b className="price">{formatPrice(order.total)}</b> to <b className="font-mono">{store.airtelNumber}</b> ({store.momoAccountName}).
          </p>
          <p className="text-muted">Use your order number #{order.number} as the reference.</p>
        </PayBox>
      )}
      {order.paymentMethod === "cod" && (
        <PayBox title="Cash on delivery">
          <p>
            Please have <b className="price">{formatPrice(order.total)}</b> ready when the rider arrives. MoMo on delivery also works.
          </p>
        </PayBox>
      )}

      <section className="rounded-2xl border border-border bg-surface">
        <ul className="divide-y divide-border">
          {order.items.map((i, idx) => (
            <li key={idx} className="flex items-center gap-3 p-3 text-sm">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
              </div>
              <span className="flex-1">
                {i.name} <span className="text-muted">× {i.quantity}</span>
              </span>
              <span className="price font-medium">{formatPrice(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-border p-3 text-sm">
          <div className="flex justify-between"><span className="text-muted">Delivery ({order.zone})</span><span className="price">{order.deliveryFee ? formatPrice(order.deliveryFee) : "Free"}</span></div>
          <div className="flex justify-between"><span className="text-muted">Payment</span><span>{method?.name} · {paid ? "Paid" : "Not paid yet"}</span></div>
          <div className="flex justify-between pt-1 text-base font-bold"><span>Total</span><span className="price font-display">{formatPrice(order.total)}</span></div>
        </div>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <a href={`https://wa.me/${store.whatsapp}?text=${wa}`} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold hover:border-success hover:text-success">
          <MessageCircle className="size-4" /> Chat with us on WhatsApp
        </a>
        <Link href="/discover" className="flex flex-1 items-center justify-center rounded-xl bg-accent py-3 text-sm font-semibold text-white">
          Keep shopping
        </Link>
      </div>
      <p className="text-center text-xs text-muted">Bookmark this page to check your order status.</p>
    </div>
  );
}

function PayBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm">
      <h2 className="flex items-center gap-2 font-display font-semibold">
        <Smartphone className="size-4 text-accent" /> {title}
      </h2>
      {children}
    </section>
  );
}
