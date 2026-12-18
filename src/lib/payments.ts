import "server-only";
import { store } from "./config";
import type { Order } from "./orders";

/**
 * Online mobile money via Flutterwave (supports MTN MoMo and Airtel Money in Rwanda).
 * Set FLUTTERWAVE_SECRET_KEY to turn it on. Without it, customers get manual
 * MoMo Pay instructions and you confirm payment in the admin portal.
 */
const FLW_API = "https://api.flutterwave.com/v3";

export function onlinePaymentsEnabled() {
  return !!process.env.FLUTTERWAVE_SECRET_KEY;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Creates a hosted checkout and returns the link to redirect the customer to. */
export async function createPaymentLink(order: Order): Promise<string> {
  const res = await fetch(`${FLW_API}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: order.id,
      amount: order.total,
      currency: "RWF",
      redirect_url: `${siteUrl()}/api/payments/flutterwave/callback`,
      payment_options: "mobilemoneyrwanda",
      customer: {
        email: order.email || store.email,
        phonenumber: order.phone,
        name: order.customerName,
      },
      customizations: { title: store.name, description: `Order #${order.number}` },
      meta: { order_number: order.number },
    }),
  });
  const json = (await res.json()) as { status: string; message?: string; data?: { link: string } };
  if (!res.ok || json.status !== "success" || !json.data?.link) {
    throw new Error(json.message || "Could not start mobile money payment");
  }
  return json.data.link;
}

/** Confirms with Flutterwave that a transaction really paid this order in full. */
export async function verifyPayment(transactionId: string, order: Order) {
  const res = await fetch(`${FLW_API}/transactions/${encodeURIComponent(transactionId)}/verify`, {
    headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` },
    cache: "no-store",
  });
  if (!res.ok) return false;
  const json = (await res.json()) as {
    status: string;
    data?: { status: string; tx_ref: string; amount: number; currency: string };
  };
  const d = json.data;
  return (
    json.status === "success" &&
    d?.status === "successful" &&
    d.tx_ref === order.id &&
    d.currency === "RWF" &&
    d.amount >= order.total
  );
}
