import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { adminListProducts } from "@/lib/products";
import { categoryName } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { updateStock } from "../../actions";

export default function AdminProductsPage(props: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <ProductsTable searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ProductsTable({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const products = await adminListProducts(q || undefined);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Products ({products.length})</h1>
        <Link href="/admin/products/new" className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
          <Plus className="size-4" /> Add product
        </Link>
      </div>
      {sp.saved && (
        <p className="flex items-center gap-2 rounded-xl bg-success/10 p-3 text-sm text-success">
          <CheckCircle2 className="size-4" /> Product saved. It&apos;s live in the store.
        </p>
      )}
      <form className="max-w-sm">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search products…"
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none focus:border-accent"
        />
      </form>
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-accent">
                    <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                      {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />}
                    </span>
                    <span>
                      <span className="line-clamp-1 font-medium">{p.name}</span>
                      <span className="text-xs text-muted">{p.brand}</span>
                    </span>
                  </Link>
                </td>
                <td className="p-3 text-muted">{categoryName(p.category)}</td>
                <td className="price p-3 font-medium">{formatPrice(p.price)}</td>
                <td className="p-3">
                  <form action={updateStock} className="flex items-center gap-1">
                    <input type="hidden" name="id" value={p.id} />
                    <input
                      name="stock"
                      type="number"
                      min={0}
                      defaultValue={p.stock}
                      aria-label={`Stock for ${p.name}`}
                      className={`price w-20 rounded-lg border border-border bg-bg px-2 py-1.5 outline-none focus:border-accent ${p.stock <= 3 ? "text-warning" : ""}`}
                    />
                    <button className="rounded-lg px-2 py-1.5 text-xs text-accent hover:bg-accent/10">Save</button>
                  </form>
                </td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${p.active ? "bg-success/15 text-success" : "bg-surface-2 text-muted"}`}>
                    {p.active ? "Live" : "Hidden"}
                  </span>
                  {p.featured && <span className="ml-1 rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">Featured</span>}
                </td>
                <td className="p-3 text-right">
                  <Link href={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`} className="inline-grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text">
                    <Pencil className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
