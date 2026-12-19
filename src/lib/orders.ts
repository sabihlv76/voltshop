import "server-only";
import { randomUUID } from "node:crypto";
import { iso, query, run, transaction, type Db } from "./db";
import type { OrderStatus, PaymentMethodId } from "./config";
import { isLocale, type Locale } from "@/i18n/config";

export type OrderItem = {
  productId: number | null;
  name: string;
  image: string | null;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  number: number;
  customerName: string;
  phone: string;
  email: string | null;
  zone: string;
  address: string;
  notes: string | null;
  /** Language the customer used on the store. */
  locale: Locale;
  paymentMethod: PaymentMethodId;
  paymentStatus: "unpaid" | "paid" | "failed";
  paymentRef: string | null;
  status: OrderStatus;
  subtotal: number;
  deliveryFee: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

type OrderRow = {
  id: string;
  number: number;
  customer_name: string;
  phone: string;
  email: string | null;
  zone: string;
  address: string;
  notes: string | null;
  locale: string;
  payment_method: PaymentMethodId;
  payment_status: Order["paymentStatus"];
  payment_ref: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: Date | string;
};

function toOrder(r: OrderRow, items: OrderItem[]): Order {
  return {
    id: r.id,
    number: r.number,
    customerName: r.customer_name,
    phone: r.phone,
    email: r.email,
    zone: r.zone,
    address: r.address,
    notes: r.notes,
    locale: isLocale(r.locale) ? r.locale : "en",
    paymentMethod: r.payment_method,
    paymentStatus: r.payment_status,
    paymentRef: r.payment_ref,
    status: r.status,
    subtotal: r.subtotal,
    deliveryFee: r.delivery_fee,
    total: r.total,
    createdAt: iso(r.created_at)!,
    items,
  };
}

type ItemRow = { order_id: string; product_id: number | null; name: string; image: string | null; price: number; quantity: number };

const toItem = (i: ItemRow): OrderItem => ({ productId: i.product_id, name: i.name, image: i.image, price: i.price, quantity: i.quantity });

async function itemsFor(db: Db, orderId: string): Promise<OrderItem[]> {
  const rows = await db.query<ItemRow>(
    "SELECT order_id, product_id, name, image, price, quantity FROM order_items WHERE order_id = $1 ORDER BY id",
    [orderId],
  );
  return rows.map(toItem);
}

/** Loads the items of many orders in one query. */
async function withItems(rows: OrderRow[]): Promise<Order[]> {
  if (rows.length === 0) return [];
  const items = await query<ItemRow>(
    `SELECT order_id, product_id, name, image, price, quantity FROM order_items
     WHERE order_id IN (${rows.map((_, i) => `$${i + 1}`).join(",")}) ORDER BY id`,
    rows.map((r) => r.id),
  );
  return rows.map((r) => toOrder(r, items.filter((i) => i.order_id === r.id).map(toItem)));
}

export type NewOrder = Omit<Order, "id" | "number" | "paymentStatus" | "paymentRef" | "status" | "createdAt">;

export class OutOfStockError extends Error {
  constructor(readonly productName: string) {
    super(`${productName} is out of stock`);
  }
}

/** Creates the order and reserves stock in one transaction. */
export async function createOrder(input: NewOrder): Promise<Order> {
  const id = randomUUID();
  await transaction(async (tx) => {
    // One checkout at a time picks the next order number.
    await tx.query("SELECT pg_advisory_xact_lock(734002)");
    const [{ next }] = await tx.query<{ next: number }>("SELECT (COALESCE(MAX(number), 10000) + 1)::int AS next FROM orders");
    for (const item of input.items) {
      if (item.productId == null) continue;
      const changed = await tx.run("UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1", [
        item.quantity,
        item.productId,
      ]);
      if (changed === 0) throw new OutOfStockError(item.name);
    }
    await tx.run(
      `INSERT INTO orders (id, number, customer_name, phone, email, zone, address, notes, locale, payment_method, subtotal, delivery_fee, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        id,
        next,
        input.customerName,
        input.phone,
        input.email,
        input.zone,
        input.address,
        input.notes,
        input.locale,
        input.paymentMethod,
        input.subtotal,
        input.deliveryFee,
        input.total,
      ],
    );
    for (const i of input.items) {
      await tx.run("INSERT INTO order_items (order_id, product_id, name, image, price, quantity) VALUES ($1, $2, $3, $4, $5, $6)", [
        id,
        i.productId,
        i.name,
        i.image,
        i.price,
        i.quantity,
      ]);
    }
  });
  return (await getOrder(id))!;
}

export async function getOrder(id: string): Promise<Order | null> {
  const [row] = await query<OrderRow>("SELECT * FROM orders WHERE id = $1", [id]);
  return row ? (await withItems([row]))[0] : null;
}

/** For "Track your order": both the number and the phone must match. */
export async function findOrderForTracking(number: number, phone: string): Promise<{ id: string; locale: Locale } | null> {
  const [row] = await query<{ id: string; locale: string }>("SELECT id, locale FROM orders WHERE number = $1 AND phone = $2", [
    number,
    phone,
  ]);
  return row ? { id: row.id, locale: isLocale(row.locale) ? row.locale : "en" } : null;
}

export async function listOrders(status?: string): Promise<Order[]> {
  const rows = status
    ? await query<OrderRow>("SELECT * FROM orders WHERE status = $1 ORDER BY number DESC LIMIT 500", [status])
    : await query<OrderRow>("SELECT * FROM orders ORDER BY number DESC LIMIT 500");
  return withItems(rows);
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  await transaction(async (tx) => {
    const [current] = await tx.query<{ status: OrderStatus }>("SELECT status FROM orders WHERE id = $1 FOR UPDATE", [id]);
    if (!current) return;
    // Put stock back when an order is cancelled (and take it again if un-cancelled).
    if (status === "cancelled" && current.status !== "cancelled") {
      for (const i of await itemsFor(tx, id)) {
        if (i.productId != null) await tx.run("UPDATE products SET stock = stock + $1 WHERE id = $2", [i.quantity, i.productId]);
      }
    } else if (current.status === "cancelled" && status !== "cancelled") {
      for (const i of await itemsFor(tx, id)) {
        if (i.productId != null)
          await tx.run("UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2", [i.quantity, i.productId]);
      }
    }
    await tx.run("UPDATE orders SET status = $1 WHERE id = $2", [status, id]);
  });
}

export async function markOrderPaid(id: string, ref: string | null) {
  await run(
    "UPDATE orders SET payment_status = 'paid', payment_ref = COALESCE($1, payment_ref), status = CASE WHEN status = 'pending' THEN 'paid' ELSE status END WHERE id = $2",
    [ref, id],
  );
}

export async function markOrderPaymentFailed(id: string) {
  await run("UPDATE orders SET payment_status = 'failed' WHERE id = $1 AND payment_status != 'paid'", [id]);
}

export async function getStats() {
  const [s] = await query<{ products: number; lowStock: number; ordersToday: number; pending: number; revenue30d: number }>(`
    SELECT
      (SELECT COUNT(*)::int FROM products) AS "products",
      (SELECT COUNT(*)::int FROM products WHERE active = 1 AND stock <= 3) AS "lowStock",
      (SELECT COUNT(*)::int FROM orders
        WHERE (created_at AT TIME ZONE 'Africa/Kigali')::date = (now() AT TIME ZONE 'Africa/Kigali')::date) AS "ordersToday",
      (SELECT COUNT(*)::int FROM orders WHERE status IN ('pending','paid','processing')) AS "pending",
      (SELECT COALESCE(SUM(total), 0)::int FROM orders
        WHERE status != 'cancelled' AND payment_status = 'paid' AND created_at >= now() - interval '30 days') AS "revenue30d"
  `);
  return s;
}
