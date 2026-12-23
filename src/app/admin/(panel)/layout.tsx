import Link from "next/link";
import { LayoutDashboard, LogOut, Package, ShoppingBag, Store } from "lucide-react";
import { store } from "@/lib/config";
import { logout } from "../actions";
import { AdminNavLink } from "./nav-link";
import { AdminInstallButton } from "./install-button";

// Admin pages are always rendered per request for the signed-in admin.
export const instant = false;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[220px_1fr]">
      <aside className="sticky top-0 z-30 flex items-center gap-1 overflow-x-auto border-b border-border bg-surface px-3 py-2 md:h-dvh md:flex-col md:items-stretch md:border-b-0 md:border-r md:p-4">
        <p className="mr-2 hidden px-2 pb-4 font-display text-lg font-bold md:block">{store.name} admin</p>
        <AdminNavLink href="/admin" exact icon={<LayoutDashboard className="size-4" />}>Dashboard</AdminNavLink>
        <AdminNavLink href="/admin/products" icon={<Package className="size-4" />}>Products</AdminNavLink>
        <AdminNavLink href="/admin/orders" icon={<ShoppingBag className="size-4" />}>Orders</AdminNavLink>
        <div className="md:mt-auto" />
        <AdminInstallButton />
        <Link href="/" target="_blank" className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-text">
          <Store className="size-4" /> View store
        </Link>
        <form action={logout}>
          <button className="flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-text">
            <LogOut className="size-4" /> Log out
          </button>
        </form>
      </aside>
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
