import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "./db";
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
  created_at: string;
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
    createdAt: r.created_at,
    items,
  };
}

function itemsFor(orderId: string): OrderItem[] {
  return (
    db()
      .prepare("SELECT product_id, name, image, price, quantity FROM order_items WHERE order_id = ?")
      .all(orderId) as { product_id: number | null; name: string; image: string | null; price: number; quantity: number }[]
  ).map((i) => ({ productId: i.product_id, name: i.name, image: i.image, price: i.price, quantity: i.quantity }));
}

export type NewOrder = Omit<Order, "id" | "number" | "paymentStatus" | "paymentRef" | "status" | "createdAt">;

export class OutOfStockError extends Error {
  constructor(readonly productName: string) {
    super(`${productName} is out of stock`);
  }
}

/** Creates the order and reserves stock in one transaction. */
export function createOrder(input: NewOrder): Order {
  const id = randomUUID();
  const conn = db();
  const tx = conn.transaction(() => {
    const { next } = conn.prepare("SELECT COALESCE(MAX(number), 10000) + 1 AS next FROM orders").get() as { next: number };
    for (const item of input.items) {
      if (item.productId == null) continue;
      const res = conn
        .prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?")
        .run(item.quantity, item.productId, item.quantity);
      if (res.changes === 0) throw new OutOfStockError(item.name);
    }
    conn
      .prepare(
        `INSERT INTO orders (id, number, customer_name, phone, email, zone, address, notes, locale, payment_method, subtotal, delivery_fee, total)
         VALUES (@id, @number, @customerName, @phone, @email, @zone, @address, @notes, @locale, @paymentMethod, @subtotal, @deliveryFee, @total)`,
      )
      .run({
        id,
        number: next,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        zone: input.zone,
        address: input.address,
        notes: input.notes,
        locale: input.locale,
        paymentMethod: input.paymentMethod,
        subtotal: input.subtotal,
        deliveryFee: input.deliveryFee,
        total: input.total,
      });
    const insertItem = conn.prepare(
      "INSERT INTO order_items (order_id, product_id, name, image, price, quantity) VALUES (?, ?, ?, ?, ?, ?)",
    );
    for (const i of input.items) insertItem.run(id, i.productId, i.name, i.image, i.price, i.quantity);
  });
  tx();
  return getOrder(id)!;
}

export function getOrder(id: string): Order | null {
  const row = db().prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
  return row ? toOrder(row, itemsFor(row.id)) : null;
}

/** For "Track your order": both the number and the phone must match. */
export function findOrderForTracking(number: number, phone: string): { id: string; locale: Locale } | null {
  const row = db().prepare("SELECT id, locale FROM orders WHERE number = ? AND phone = ?").get(number, phone) as
    | { id: string; locale: string }
    | undefined;
  return row ? { id: row.id, locale: isLocale(row.locale) ? row.locale : "en" } : null;
}

export function listOrders(status?: string): Order[] {
  const rows = (
    status
      ? db().prepare("SELECT * FROM orders WHERE status = ? ORDER BY number DESC LIMIT 500").all(status)
      : db().prepare("SELECT * FROM orders ORDER BY number DESC LIMIT 500").all()
  ) as OrderRow[];
  return rows.map((r) => toOrder(r, itemsFor(r.id)));
}

export function setOrderStatus(id: string, status: OrderStatus) {
  const conn = db();
  conn.transaction(() => {
    const current = conn.prepare("SELECT status FROM orders WHERE id = ?").get(id) as { status: OrderStatus } | undefined;
    if (!current) return;
    // Put stock back when an order is cancelled (and take it again if un-cancelled).
    if (status === "cancelled" && current.status !== "cancelled") {
      for (const i of itemsFor(id)) {
        if (i.productId != null) conn.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(i.quantity, i.productId);
      }
    } else if (current.status === "cancelled" && status !== "cancelled") {
      for (const i of itemsFor(id)) {
        if (i.productId != null)
          conn.prepare("UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?").run(i.quantity, i.productId);
      }
    }
    conn.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  })();
}

export function markOrderPaid(id: string, ref: string | null) {
  db()
    .prepare(
      "UPDATE orders SET payment_status = 'paid', payment_ref = COALESCE(?, payment_ref), status = CASE WHEN status = 'pending' THEN 'paid' ELSE status END WHERE id = ?",
    )
    .run(ref, id);
}

export function markOrderPaymentFailed(id: string) {
  db().prepare("UPDATE orders SET payment_status = 'failed' WHERE id = ? AND payment_status != 'paid'").run(id);
}

export function getStats() {
  const conn = db();
  const one = <T,>(sql: string) => conn.prepare(sql).get() as T;
  return {
    products: one<{ n: number }>("SELECT COUNT(*) AS n FROM products").n,
    lowStock: one<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE active = 1 AND stock <= 3").n,
    ordersToday: one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE date(created_at) = date('now')").n,
    pending: one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE status IN ('pending','paid','processing')").n,
    revenue30d: one<{ n: number }>(
      "SELECT COALESCE(SUM(total),0) AS n FROM orders WHERE status != 'cancelled' AND payment_status = 'paid' AND created_at >= datetime('now','-30 days')",
    ).n,
  };
}
