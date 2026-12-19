import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MessageCircle, Smartphone } from "lucide-react";
import { getOrder } from "@/lib/orders";
import { deliveryZones, store } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { ClearCart } from "./clear-cart";
import { getT } from "@/i18n/server";
import { fmt, localePath } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.meta.orderTitle, robots: { index: false } };
}

export default function OrderPage(props: PageProps<"/[lang]/order/[id]">) {
  return (
    <Suspense fallback={<div className="mx-auto mt-10 h-96 max-w-2xl skeleton rounded-3xl" />}>
      <OrderDetails params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function OrderDetails({ params, searchParams }: Pick<PageProps<"/[lang]/order/[id]">, "params" | "searchParams">) {
  await connection(); // always read the latest order status
  const { id } = await params;
  const sp = await searchParams;
  const order = await getOrder(id);
  if (!order) notFound();
  const paid = order.paymentStatus === "paid";
  const { t, locale } = await getT();
  const o = t.order;
  const method = t.checkout.methods[order.paymentMethod];
  // Zones are saved in English for the admin; show the shopper's language when we recognise it.
  const zoneId = deliveryZones.find((z) => z.name === order.zone)?.id;
  const zone = zoneId ? t.checkout.zones[zoneId] : order.zone;
  const failed = sp.payment === "failed" && !paid;
  const wa = encodeURIComponent(fmt(o.whatsappText, { store: store.name, number: order.number }));
  // Puts bold values into a translated sentence: rich("Pay {amount}", { amount: <b>…</b> }).
  const rich = (text: string, parts: Record<string, React.ReactNode>) =>
    text.split(/(\{\w+\})/).map((chunk, i) => {
      const key = chunk.match(/^\{(\w+)\}$/)?.[1];
      return <span key={i}>{key && key in parts ? parts[key] : chunk}</span>;
    });
  const amount = <b className="price">{formatPrice(order.total)}</b>;

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-8">
      <ClearCart orderId={order.id} />
      <div className="space-y-2 text-center">
        <span className={`mx-auto grid size-16 place-items-center rounded-full ${paid ? "bg-success/15 text-success" : "bg-accent/15 text-accent"}`}>
          {paid ? <CheckCircle2 className="size-8" /> : <Clock className="size-8" />}
        </span>
        <h1 className="font-display text-2xl font-bold">
          {paid ? o.paidTitle : o.placedTitle}
        </h1>
        <p className="text-muted">
          {rich(o.callNote, { number: <b className="price text-text">#{order.number}</b>, phone: order.phone })}
        </p>
      </div>

      {failed && (
        <p className="rounded-2xl bg-deal/10 p-4 text-sm text-deal">
          {o.failed}
        </p>
      )}

      {!paid && order.paymentMethod === "mtn_momo" && (
        <PayBox title={o.payMomo}>
          <p>
            {rich(o.momoDial, {
              code: <b className="font-mono">*182*8*1*{store.momoPayCode}#</b>,
              amount,
              account: <b>{store.momoAccountName}</b>,
            })}
          </p>
          <p className="text-muted">{fmt(o.momoRef, { number: order.number })}</p>
        </PayBox>
      )}
      {!paid && order.paymentMethod === "airtel_money" && (
        <PayBox title={o.payAirtel}>
          <p>{rich(o.airtelSend, { amount, number: <b className="font-mono">{store.airtelNumber}</b>, account: store.momoAccountName })}</p>
          <p className="text-muted">{fmt(o.airtelRef, { number: order.number })}</p>
        </PayBox>
      )}
      {order.paymentMethod === "cod" && (
        <PayBox title={o.cod}>
          <p>{rich(o.codText, { amount })}</p>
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
          <div className="flex justify-between"><span className="text-muted">{fmt(o.delivery, { zone })}</span><span className="price">{order.deliveryFee ? formatPrice(order.deliveryFee) : o.free}</span></div>
          <div className="flex justify-between"><span className="text-muted">{o.payment}</span><span>{method?.name} · {paid ? o.paid : o.notPaid}</span></div>
          <div className="flex justify-between pt-1 text-base font-bold"><span>{o.total}</span><span className="price font-display">{formatPrice(order.total)}</span></div>
        </div>
      </section>

      <div className="flex flex-col gap-2 sm:flex-row">
        <a href={`https://wa.me/${store.whatsapp}?text=${wa}`} target="_blank" rel="noopener" className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-3 text-sm font-semibold hover:border-success hover:text-success">
          <MessageCircle className="size-4" /> {o.chat}
        </a>
        <Link href={localePath(locale, "/discover")} className="flex flex-1 items-center justify-center rounded-xl bg-accent py-3 text-sm font-semibold text-white">
          {o.keepShopping}
        </Link>
      </div>
      <p className="text-center text-xs text-muted">{o.bookmark}</p>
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
