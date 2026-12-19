import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { aiEnabled } from "@/lib/product-ai";
import { ProductForm } from "../product-form";

// "Fill in with AI" can take up to a minute.
export const maxDuration = 120;

export default function NewProductPage() {
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold">Add a product</h1>
      <Suspense fallback={<div className="skeleton h-96 rounded-2xl" />}>
        <Guarded />
      </Suspense>
    </div>
  );
}

async function Guarded() {
  await requireAdmin();
  return <ProductForm aiEnabled={aiEnabled()} />;
}
