import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { aiEnabled } from "@/lib/product-ai";
import { adminGetProduct } from "@/lib/products";
import { deleteProduct } from "../../../actions";
import { ProductForm } from "../product-form";
import { ConfirmButton } from "../../confirm-button";

// "Fill in with AI" can take up to a minute.
export const maxDuration = 120;

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
      <Editor params={props.params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  await requireAdmin();
  const { id } = await params;
  const product = await adminGetProduct(Number(id));
  if (!product) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Edit product</h1>
        <div className="flex items-center gap-2">
          {product.active && (
            <Link href={`/product/${product.slug}`} target="_blank" className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm hover:bg-surface-2">
              <ExternalLink className="size-4" /> View in store
            </Link>
          )}
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <ConfirmButton message={`Delete "${product.name}"? This can't be undone.`} className="flex items-center gap-1.5 rounded-xl border border-deal/40 px-3 py-2 text-sm text-deal hover:bg-deal/10">
              <Trash2 className="size-4" /> Delete
            </ConfirmButton>
          </form>
        </div>
      </div>
      <ProductForm key={product.id} product={product} aiEnabled={aiEnabled()} />
    </div>
  );
}
