import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { ProductForm } from "../product-form";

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
  return <ProductForm />;
}
