import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/lib/config";
import { alternates, getT } from "@/i18n/server";
import { fmt, localePath } from "@/i18n/config";
import { categoryLabel } from "@/i18n/dictionaries";
import { getCategoryCounts } from "@/lib/products";
import { CategoryIcon } from "@/components/category-icon";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.categoriesPage.title, description: t.categoriesPage.description, alternates: alternates(locale, "/categories") };
}

export default async function CategoriesPage() {
  const { t, locale } = await getT();
  const counts = await getCategoryCounts();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">{t.categoriesPage.title}</h1>
      <p className="mt-2 text-muted">{t.categoriesPage.lead}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link
              href={localePath(locale, `/shop?category=${c.slug}`)}
              className="group flex h-full flex-col gap-6 rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
            >
              <span className="grid size-12 place-items-center rounded-xl bg-accent/10 text-accent">
                <CategoryIcon slug={c.slug} className="size-6" />
              </span>
              <span className="mt-auto flex items-end justify-between gap-2">
                <span>
                  <span className="block font-display text-lg font-semibold">{categoryLabel(t, c.slug)}</span>
                  <span className="text-sm text-muted">{fmt(t.home.productsCount, { n: counts[c.slug] ?? 0 })}</span>
                </span>
                <ArrowRight className="size-5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
