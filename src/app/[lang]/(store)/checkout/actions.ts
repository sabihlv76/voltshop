"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { updateTag } from "next/cache";
import { z } from "zod";
import { deliveryZones, paymentMethods, store } from "@/lib/config";
import { createOrder, OutOfStockError } from "@/lib/orders";
import { getProductsByIdsFresh, PRODUCTS_TAG } from "@/lib/products";
import { createPaymentLink, onlinePaymentsEnabled } from "@/lib/payments";
import { notifyNewOrder } from "@/lib/notify";
import { defaultLocale, fmt, isLocale, localePath, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";

export type CheckoutState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Echoed back so the form keeps what the customer typed. */
  values?: Record<string, string>;
};

/** Accepts 07XXXXXXXX, 7XXXXXXXX, 2507XXXXXXXX or +2507XXXXXXXX. Returns +2507XXXXXXXX. */
function normalizeRwandaPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  const local = digits.startsWith("250") ? digits.slice(3) : digits.startsWith("0") ? digits.slice(1) : digits;
  return /^7[2389]\d{7}$/.test(local) ? `+250${local}` : null;
}

const makeSchema = (e: Dictionary["checkout"]["errors"]) => z.object({
  name: z.string().trim().min(2, e.name).max(80),
  phone: z.string().trim(),
  email: z.union([z.literal(""), z.email(e.email)]).optional(),
  zone: z.enum(deliveryZones.map((z) => z.id) as [string, ...string[]]),
  address: z.string().trim().max(300),
  notes: z.string().trim().max(500).optional(),
  payment: z.enum(paymentMethods.map((p) => p.id) as [string, ...string[]]),
  items: z
    .array(z.object({ id: z.number().int().positive(), qty: z.number().int().min(1).max(20) }))
    .min(1, e.emptyCart)
    .max(50),
});

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const values: Record<string, string> = {};
  for (const k of ["name", "phone", "email", "address", "notes"]) values[k] = String(formData.get(k) ?? "");
  const result = await place(formData);
  return { ...result, values };
}

async function place(formData: FormData): Promise<CheckoutState> {
  // Server actions can't read the page's language, so the form sends it.
  const lang = formData.get("lang");
  const locale: Locale = isLocale(lang) ? lang : defaultLocale;
  const e = getDictionary(locale).checkout.errors;
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") || "[]"));
  } catch {}

  const parsed = makeSchema(e).safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    zone: formData.get("zone"),
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
    payment: formData.get("payment"),
    items,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: e.check, fieldErrors };
  }
  const data = parsed.data;
  const phone = normalizeRwandaPhone(data.phone);
  if (!phone) return { error: e.check, fieldErrors: { phone: e.phone } };
  if (data.zone !== "pickup" && data.address.length < 4) {
    return { error: e.check, fieldErrors: { address: e.address } };
  }

  // Never trust prices from the browser: load them fresh from the database.
  const qtyById = new Map<number, number>();
  for (const i of data.items) qtyById.set(i.id, (qtyById.get(i.id) ?? 0) + i.qty);
  const products = getProductsByIdsFresh([...qtyById.keys()]);
  if (products.length !== qtyById.size) return { error: e.unavailable };
  for (const p of products) {
    if (p.stock < qtyById.get(p.id)!) return { error: fmt(e.lowStock, { n: p.stock, name: p.name }) };
  }

  const subtotal = products.reduce((sum, p) => sum + p.price * qtyById.get(p.id)!, 0);
  const zone = deliveryZones.find((z) => z.id === data.zone)!;
  const deliveryFee = zone.id === "pickup" || subtotal >= store.freeDeliveryFrom ? 0 : zone.fee;

  let order;
  try {
    order = createOrder({
      customerName: data.name,
      phone,
      email: data.email || null,
      zone: zone.name,
      address: zone.id === "pickup" ? "Store pickup" : data.address,
      notes: data.notes || null,
      locale,
      paymentMethod: data.payment as (typeof paymentMethods)[number]["id"],
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      items: products.map((p) => ({ productId: p.id, name: p.name, image: p.images[0] ?? null, price: p.price, quantity: qtyById.get(p.id)! })),
    });
  } catch (err) {
    if (err instanceof OutOfStockError) return { error: fmt(e.outOfStock, { name: err.productName }) };
    throw err;
  }
  updateTag(PRODUCTS_TAG); // stock changed

  // Alert the shop owner once the customer's response has been sent.
  const placed = order;
  const lowStock = getProductsByIdsFresh(products.map((p) => p.id))
    .filter((p) => p.stock <= 3)
    .map((p) => ({ name: p.name, stock: p.stock }));
  const goesOnline = order.paymentMethod !== "cod" && onlinePaymentsEnabled();
  if (goesOnline) {
    // Send before leaving for the payment page, so "New order" arrives before "Payment received".
    // Capped at 4 seconds so a slow provider can't hold up checkout.
    await Promise.race([notifyNewOrder(placed, lowStock), new Promise((r) => setTimeout(r, 4000))]);
  } else {
    after(() => notifyNewOrder(placed, lowStock));
  }

  if (goesOnline) {
    let link: string | null = null;
    try {
      link = await createPaymentLink(order);
    } catch (e) {
      console.error("Payment link failed", e);
    }
    if (link) redirect(link);
  }
  redirect(localePath(locale, `/order/${order.id}`));
}
