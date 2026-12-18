import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BadgeCheck, ChevronRight, Compass, Flame, ShieldCheck, Smartphone, Truck } from "lucide-react";
import { categories } from "@/lib/config";
import { getBrands, getCategoryCounts, getDeals, getFeaturedProducts, getProducts } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { CategoryIcon } from "@/components/category-icon";
import { alternates, getLocale, getT } from "@/i18n/server";
import { fmt, localePath } from "@/i18n/config";
import { localizeProduct } from "@/i18n/products";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: alternates(await getLocale(), "/") };
}

export default async function HomePage() {
  const { t, locale } = await getT();
  const [deals, featured, latest, counts, brands] = await Promise.all([
    getDeals(10),
    getFeaturedProducts(8),
    getProducts({ sort: "new", limit: 8 }),
    getCategoryCounts(),
    getBrands(10),
  ]);
  const local = (list: typeof deals) => list.map((p) => localizeProduct(p, locale));
  const hero = featured[0] ?? latest[0];
  const to = (path: string) => localePath(locale, path);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pb-12 pt-4 md:space-y-16 md:pt-6">
      {/* Hero + side promos */}
      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-5 text-white sm:p-10">
          {/* Fine grid + soft glow keep the banner calm and premium. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]"
          />
          <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-96 rounded-full bg-[#2453f0]/40 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
            <div className="space-y-4 sm:space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium">
                <BadgeCheck className="size-3.5 text-spark" /> {t.home.badge}
              </span>
              <h1 className="font-display text-[2rem] font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                {t.home.heroLine1}
                <br />
                <span className="text-spark">{t.home.heroLine2}</span>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-white/70 sm:text-[15px]">{t.meta.description}</p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={to("/shop")}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm sm:px-5 sm:py-3 font-semibold text-ink transition hover:bg-white/90"
                >
                  {t.home.browseAll} <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={to("/discover")}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm sm:px-5 sm:py-3 font-semibold transition hover:bg-white/10"
                >
                  <Compass className="size-4" /> {t.home.startScrolling}
                </Link>
              </div>
            </div>
            {hero?.images[0] && (
              <Link href={to(`/product/${hero.slug}`)} className="group relative hidden md:block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white">
                  <Image src={hero.images[0]} alt={hero.name} fill priority sizes="40vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="absolute -bottom-3 left-4 right-4 flex items-center justify-between gap-3 rounded-xl bg-white/95 px-4 py-3 text-ink shadow-xl backdrop-blur">
                  <span className="line-clamp-1 text-sm font-semibold">{hero.name}</span>
                  <span className="price shrink-0 font-display text-sm font-bold text-accent">{formatPrice(hero.price)}</span>
                </div>
              </Link>
            )}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <PromoTile href={to("/deals")} icon={<Flame className="size-5" />} title={t.home.flashDeals} text={t.home.promoDealsText} tone="deal" image={(deals[0] ?? latest[0])?.images[0]} />
          <PromoTile href={to("/discover")} icon={<Compass className="size-5" />} title={t.nav.discover} text={t.home.promoDiscoverText} tone="accent" image={[...featured, ...latest].find((p) => p.category !== (deals[0] ?? latest[0])?.category)?.images[0]} />
        </div>
      </section>

      {/* Trust strip */}
      <section className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface md:grid-cols-4">
        {[BadgeCheck, ShieldCheck, Truck, Smartphone].map((Icon, i) => ({ Icon, ...t.home.trust[i] })).map(({ Icon, title, text }, i) => (
          <div
            key={title}
            className={`flex items-center gap-3 p-4 ${i % 2 === 1 ? "border-l border-border" : ""} ${i >= 2 ? "border-t border-border md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""}`}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
              <Icon className="size-5" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section>
        <SectionHeading title={t.home.byCategory} href={to("/categories")} seeAll={t.home.seeAll} />
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:grid-cols-8">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={to(`/shop?category=${c.slug}`)}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface px-2 py-4 text-center transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent transition group-hover:bg-accent group-hover:text-white">
                <CategoryIcon slug={c.slug} className="size-6" />
              </span>
              <span className="line-clamp-2 text-xs font-medium leading-tight sm:text-sm">{t.categories[c.slug]}</span>
              <span className="hidden text-[11px] text-muted sm:block">{fmt(t.home.productsCount, { n: counts[c.slug] ?? 0 })}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash deals rail */}
      {deals.length > 0 && (
        <section>
          <SectionHeading
            title={t.home.flashDeals}
            icon={<Flame className="size-5 text-deal" />}
            subtitle={t.home.flashDealsSub}
            href={to("/deals")}
            seeAll={t.home.seeAll}
          />
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2">
            {local(deals).map((p) => (
              <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section>
          <SectionHeading title={t.home.trending} href={to("/shop?sort=popular")} seeAll={t.home.seeAll} />
          {/* Full rows only: 4 or 8 cards. */}
          <ProductGrid products={local(featured.slice(0, featured.length >= 8 ? 8 : 4))} />
        </section>
      )}

      {/* Discover teaser */}
      <Link
        href={to("/discover")}
        className="group flex items-center gap-4 rounded-3xl border border-border bg-surface p-5 transition hover:border-accent/40 sm:p-6"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-spark">
          <Compass className="size-6" />
        </span>
        <div className="flex-1">
          <p className="font-display text-lg font-semibold">{t.home.teaserTitle}</p>
          <p className="text-sm text-muted">{t.home.teaserText}</p>
        </div>
        <ChevronRight className="size-5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
      </Link>

      <section>
        <SectionHeading title={t.home.newArrivals} href={to("/shop")} seeAll={t.home.seeAll} />
        <ProductGrid products={local(latest)} />
      </section>

      {brands.length > 0 && (
        <section>
          <SectionHeading title={t.home.brands} />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {brands.map((b) => (
              <Link
                key={b.brand}
                href={to(`/shop?q=${encodeURIComponent(b.brand)}`)}
                className="flex h-16 items-center justify-center rounded-2xl border border-border bg-surface font-display text-lg font-bold tracking-tight text-muted transition hover:border-accent/40 hover:text-text"
              >
                {b.brand}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PromoTile({
  href,
  icon,
  title,
  text,
  tone,
  image,
}: {
  href: string;
  image?: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  tone: "deal" | "accent";
}) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-3xl border border-border p-5 transition hover:border-accent/40 hover:shadow-sm sm:p-6 ${
        tone === "deal" ? "bg-gradient-to-br from-deal/[0.07] to-surface" : "bg-gradient-to-br from-accent/[0.07] to-surface"
      }`}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <span className={`grid size-11 place-items-center rounded-2xl ${tone === "deal" ? "bg-deal/10 text-deal" : "bg-accent/10 text-accent"}`}>{icon}</span>
        <div>
          <p className="flex items-center gap-1.5 font-display text-xl font-bold tracking-tight">
            {title}
            <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
          </p>
          <p className="mt-1 text-sm text-muted">{text}</p>
        </div>
      </div>
      {image && (
        <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl bg-surface-2 shadow-sm ring-1 ring-border sm:size-32">
          <Image src={image} alt="" fill sizes="128px" className="object-cover transition duration-500 group-hover:scale-105" />
        </div>
      )}
    </Link>
  );
}

function SectionHeading({
  title,
  subtitle,
  href,
  seeAll,
  icon,
}: {
  title: string;
  subtitle?: string;
  href?: string;
  seeAll?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-2 font-display text-xl font-bold tracking-tight md:text-2xl">
          {icon}
          {title}
        </h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {href && seeAll && (
        <Link href={href} className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-accent hover:underline">
          {seeAll} <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
