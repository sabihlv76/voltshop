import { Suspense } from "react";
import Link from "next/link";
import { AlertTriangle, Package, Plus, ShoppingBag, TrendingUp } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getStats, listOrders } from "@/lib/orders";
import { adminListProducts } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { StatusBadge } from "./orders/status-badge";
import { alertChannels } from "@/lib/notify";
import { AlertsCard } from "./alerts-card";

export default function AdminHome() {
  return (
    <Suspense fallback={<div className="skeleton h-64 rounded-2xl" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdmin();
  const stats = await getStats();
  const recent = (await listOrders()).slice(0, 6);
  const low = (await adminListProducts()).filter((p) => p.active && p.stock <= 3).slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Dashboard</h1>
        <Link href="/admin/products/new" className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
          <Plus className="size-4" /> Add product
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={TrendingUp} label="Paid sales (30 days)" value={formatPrice(stats.revenue30d)} />
        <Stat icon={ShoppingBag} label="Orders to handle" value={String(stats.pending)} />
        <Stat icon={ShoppingBag} label="Orders today" value={String(stats.ordersToday)} />
        <Stat icon={Package} label="Products" value={String(stats.products)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface">
          <header className="flex items-center justify-between border-b border-border p-4">
            <h2 className="font-display font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-accent">All orders</Link>
          </header>
          {recent.length === 0 ? (
            <p className="p-4 text-sm text-muted">No orders yet. Share your store link to get the first one!</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((o) => (
                <li key={o.id} className="flex items-center gap-3 p-4 text-sm">
                  <span className="price font-mono text-muted">#{o.number}</span>
                  <span className="flex-1 truncate">{o.customerName}</span>
                  <StatusBadge status={o.status} />
                  <span className="price font-semibold">{formatPrice(o.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl border border-border bg-surface">
          <header className="flex items-center gap-2 border-b border-border p-4">
            <AlertTriangle className="size-4 text-warning" />
            <h2 className="font-display font-semibold">Low stock ({stats.lowStock})</h2>
          </header>
          {low.length === 0 ? (
            <p className="p-4 text-sm text-muted">Everything is well stocked.</p>
          ) : (
            <ul className="divide-y divide-border">
              {low.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-4 text-sm">
                  <Link href={`/admin/products/${p.id}`} className="flex-1 truncate hover:text-accent">{p.name}</Link>
                  <span className={`price font-semibold ${p.stock === 0 ? "text-deal" : "text-warning"}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <AlertsCard channels={alertChannels()} />
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <Icon className="mb-3 size-5 text-accent" />
      <p className="price font-display text-xl font-bold md:text-2xl">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
