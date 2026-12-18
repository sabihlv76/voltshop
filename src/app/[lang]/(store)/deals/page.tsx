import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Flame, Timer } from "lucide-react";
import { alternates, getT } from "@/i18n/server";
import { localePath } from "@/i18n/config";
import { localizeProduct } from "@/i18n/products";
import { getDeals } from "@/lib/products";
import { ProductGrid, ProductGridSkeleton } from "@/components/product-card";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.deals.title, description: t.deals.description, alternates: alternates(locale, "/deals") };
}

export default async function DealsPage() {
  const { t } = await getT();
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white md:p-10">
        <div aria-hidden className="absolute -right-10 -top-10 size-56 rounded-full bg-deal/30 blur-3xl" />
        <p className="relative inline-flex items-center gap-1.5 rounded-full bg-deal px-3 py-1 text-xs font-semibold">
          <Timer className="size-3.5" />
          {t.home.flashDealsSub}
        </p>
        <h1 className="relative mt-3 flex items-center gap-2 font-display text-3xl font-bold tracking-tight md:text-4xl">
          <Flame className="size-8 text-deal" />
          {t.deals.title}
        </h1>
        <p className="relative mt-2 max-w-xl text-white/70">{t.deals.lead}</p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <Deals />
      </Suspense>
    </div>
  );
}

async function Deals() {
  const { t, locale } = await getT();
  const deals = (await getDeals(48)).map((p) => localizeProduct(p, locale));
  if (deals.length === 0) {
    return (
      <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center text-muted">
        <Flame className="size-8" />
        <p>{t.deals.empty}</p>
        <Link href={localePath(locale, "/shop")} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white">
          {t.home.browseAll}
        </Link>
      </div>
    );
  }
  return <ProductGrid products={deals} />;
}
