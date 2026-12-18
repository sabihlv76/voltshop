import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, ChevronRight, Compass, ShieldCheck, Smartphone, Truck } from "lucide-react";
import { categories } from "@/lib/config";
import { getDeals, getFeaturedProducts, getProducts } from "@/lib/products";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { alternates, getLocale, getT } from "@/i18n/server";
import { localePath } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternates(await getLocale(), "/") };
}

export default async function HomePage() {
  const [deals, featured, latest] = await Promise.all([
    getDeals(10),
    getFeaturedProducts(8),
    getProducts({ sort: "new", limit: 8 }),
  ]);
  const hero = featured[0] ?? latest[0];
  const { t, locale } = await getT();
  const to = (path: string) => localePath(locale, path);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pb-10 pt-4 md:pt-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-[#14204a] via-[#0f1424] to-[#0b0d12] p-6 text-white md:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[#2F6BFF]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-[#7A3CFF]/20 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-2">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium">
              <BadgeCheck className="size-3.5 text-[#00E58F]" /> {t.home.badge}
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
              {t.home.heroLine1}
              <br />
              <span className="bg-gradient-to-r from-[#6f9bff] to-[#00E58F] bg-clip-text text-transparent">
                {t.home.heroLine2}
              </span>
            </h1>
            <p className="max-w-md text-white/70">{t.meta.description}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={to("/discover")}
                className="inline-flex items-center gap-2 rounded-full bg-[#2F6BFF] px-5 py-3 text-sm font-semibold shadow-lg shadow-[#2F6BFF]/30 hover:bg-[#4a80ff]"
              >
                <Compass className="size-4" /> {t.home.startScrolling}
              </Link>
              <Link
                href={to("/shop")}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-semibold hover:bg-white/10"
              >
                {t.home.browseAll} <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>
          {hero?.images[0] && (
            <Link href={to(`/product/${hero.slug}`)} className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl md:block">
              <Image src={hero.images[0]} alt={hero.name} fill priority sizes="50vw" className="object-cover" />
            </Link>
          )}
        </div>
      </section>

      {/* Trust strip */}
      <section className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 md:grid md:grid-cols-4">
        {[BadgeCheck, ShieldCheck, Truck, Smartphone].map((Icon, i) => ({ Icon, ...t.home.trust[i] })).map(({ Icon, title, text }) => (
          <div key={title} className="flex min-w-[200px] items-center gap-3 rounded-2xl border border-border bg-surface p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section>
        <SectionHeading title={t.home.byCategory} href={to("/shop")} seeAll={t.home.seeAll} />
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={to(`/shop?category=${c.slug}`)}
              className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-sm font-medium transition hover:border-accent hover:text-accent"
            >
              <span aria-hidden>{c.emoji}</span>
              {t.categories[c.slug]}
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals rail */}
      {deals.length > 0 && (
        <section>
          <SectionHeading title={t.home.flashDeals} subtitle={t.home.flashDealsSub} href={to("/shop?sort=popular")} seeAll={t.home.seeAll} />
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2">
            {deals.map((p) => (
              <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Discover teaser */}
      <Link
        href={to("/discover")}
        className="flex items-center gap-4 rounded-3xl border border-accent/30 bg-gradient-to-r from-accent/20 to-transparent p-5 transition hover:border-accent"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-white">
          <Compass className="size-6" />
        </span>
        <div className="flex-1">
          <p className="font-display text-lg font-semibold">{t.home.teaserTitle}</p>
          <p className="text-sm text-muted">{t.home.teaserText}</p>
        </div>
        <ChevronRight className="size-5 text-muted" />
      </Link>

      {featured.length > 0 && (
        <section>
          <SectionHeading title={t.home.trending} href={to("/shop?sort=popular")} seeAll={t.home.seeAll} />
          <ProductGrid products={featured} />
        </section>
      )}

      <section>
        <SectionHeading title={t.home.newArrivals} href={to("/shop")} seeAll={t.home.seeAll} />
        <ProductGrid products={latest} />
      </section>
    </div>
  );
}

function SectionHeading({ title, subtitle, href, seeAll }: { title: string; subtitle?: string; href?: string; seeAll: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">{title}</h2>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center text-sm font-medium text-accent hover:underline">
          {seeAll} <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
