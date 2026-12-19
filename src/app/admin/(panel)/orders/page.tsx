import { localePath } from "@/i18n/config";
import { Suspense } from "react";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/orders";
import { orderStatuses, paymentMethods } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { confirmPayment, updateOrderStatus } from "../../actions";
import { StatusBadge } from "./status-badge";

export default function AdminOrdersPage(props: PageProps<"/admin/orders">) {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <Orders searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && (orderStatuses as readonly string[]).includes(sp.status) ? sp.status : undefined;
  const orders = await listOrders(status);

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold">Orders</h1>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        <Filter href="/admin/orders" active={!status}>All</Filter>
        {orderStatuses.map((s) => (
          <Filter key={s} href={`/admin/orders?status=${s}`} active={status === s}>
            <span className="capitalize">{s}</span>
          </Filter>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">No orders here yet.</p>
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => {
            const wa = o.phone.replace(/\D/g, "");
            return (
              <li key={o.id} className="rounded-2xl border border-border bg-surface">
                <details>
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 p-4">
                    <span className="price font-mono font-semibold">#{o.number}</span>
                    <span className="min-w-0 flex-1 truncate">{o.customerName}</span>
                    <span className="text-xs text-muted">{new Date(o.createdAt).toLocaleString("en-RW", { timeZone: "Africa/Kigali", dateStyle: "medium", timeStyle: "short" })}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${o.paymentStatus === "paid" ? "bg-success/15 text-success" : "bg-surface-2 text-muted"}`}>
                      {o.paymentStatus === "paid" ? "Paid" : "Unpaid"}
                    </span>
                    <StatusBadge status={o.status} />
                    <span className="price font-display font-bold">{formatPrice(o.total)}</span>
                  </summary>
                  <div className="grid gap-4 border-t border-border p-4 md:grid-cols-2">
                    <div className="space-y-2 text-sm">
                      <p className="flex flex-wrap gap-3">
                        <a href={`tel:${o.phone}`} className="flex items-center gap-1 text-accent"><Phone className="size-3.5" /> {o.phone}</a>
                        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="flex items-center gap-1 text-success"><MessageCircle className="size-3.5" /> WhatsApp</a>
                      </p>
                      {o.email && <p className="text-muted">{o.email}</p>}
                      <p><span className="text-muted">Delivery:</span> {o.zone}</p>
                      <p><span className="text-muted">Address:</span> {o.address}</p>
                      {o.notes && <p><span className="text-muted">Notes:</span> {o.notes}</p>}
                      <p><span className="text-muted">Payment:</span> {paymentMethods.find((m) => m.id === o.paymentMethod)?.name}{o.paymentRef ? ` · ref ${o.paymentRef}` : ""}</p>
                      <ul className="mt-2 space-y-1 rounded-xl bg-bg p-3">
                        {o.items.map((i, idx) => (
                          <li key={idx} className="flex justify-between gap-2">
                            <span>{i.quantity} × {i.name}</span>
                            <span className="price">{formatPrice(i.price * i.quantity)}</span>
                          </li>
                        ))}
                        <li className="flex justify-between border-t border-border pt-1 text-muted">
                          <span>Delivery</span><span className="price">{formatPrice(o.deliveryFee)}</span>
                        </li>
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <form action={updateOrderStatus} className="flex gap-2">
                        <input type="hidden" name="id" value={o.id} />
                        <select name="status" defaultValue={o.status} aria-label="Order status" className="flex-1 rounded-xl border border-border bg-bg px-3 py-2.5 text-sm capitalize outline-none focus:border-accent">
                          {orderStatuses.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <button className="rounded-xl bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover">Update</button>
                      </form>
                      {o.paymentStatus !== "paid" && (
                        <form action={confirmPayment} className="flex gap-2">
                          <input type="hidden" name="id" value={o.id} />
                          <input name="ref" placeholder="MoMo transaction ID (optional)" className="flex-1 rounded-xl border border-border bg-bg px-3 py-2.5 text-sm outline-none focus:border-accent" />
                          <button className="rounded-xl border border-success/50 px-4 text-sm font-semibold text-success hover:bg-success/10">Mark paid</button>
                        </form>
                      )}
                      <Link href={localePath(o.locale, `/order/${o.id}`)} target="_blank" className="block text-xs text-muted hover:text-text">
                        Customer&apos;s order page ↗
                      </Link>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Filter({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm ${active ? "border-accent bg-accent text-white" : "border-border text-muted hover:text-text"}`}
    >
      {children}
    </Link>
  );
}
