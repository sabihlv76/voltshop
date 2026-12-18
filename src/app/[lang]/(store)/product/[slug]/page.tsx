import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, ChevronRight, MessageCircle, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { store } from "@/lib/config";
import { alternates, getT } from "@/i18n/server";
import { fmt, localePath } from "@/i18n/config";
import { categoryLabel } from "@/i18n/dictionaries";
import { localizeProduct } from "@/i18n/products";
import { getAllProductSlugs, getProductBySlug, getRelatedProducts, type Product } from "@/lib/products";
import { toLite } from "@/lib/lite";
import { formatPrice } from "@/lib/format";
import { Price } from "@/components/price";
import { DealCountdown } from "@/components/deal-countdown";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { CompareButton, WishlistButton } from "@/components/card-actions";
import { ShareButton } from "@/components/share-button";
import { ProductCard } from "@/components/product-card";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const found = await getProductBySlug(slug);
  const { t, locale } = await getT();
  if (!found) return { title: t.meta.productNotFound };
  const p = localizeProduct(found, locale);
  const description = fmt(t.meta.productDescription, { name: p.name, price: formatPrice(p.price), description: p.description }).slice(0, 160);
  return {
    title: p.name,
    description,
    alternates: alternates(locale, `/product/${p.slug}`),
    openGraph: { title: p.name, description, images: p.images.slice(0, 1) },
  };
}

export default function ProductPage(props: PageProps<"/[lang]/product/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<PageProps<"/[lang]/product/[slug]">, "params">) {
  const { slug } = await params;
  const found = await getProductBySlug(slug);
  if (!found) notFound();
  const { t, locale } = await getT();
  const product = localizeProduct(found, locale);
  const related = (await getRelatedProducts(product, 8)).map((p) => localizeProduct(p, locale));
  const lite = toLite(product);
  const to = (path: string) => localePath(locale, path);
  const whatsappText = encodeURIComponent(fmt(t.product.whatsappText, { store: store.name, name: product.name, price: formatPrice(product.price) }));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-4 md:pb-12">
      <ProductJsonLd product={product} url={to(`/product/${product.slug}`)} />
      <nav aria-label={t.product.breadcrumb} className="mb-4 flex items-center gap-1 text-xs text-muted">
        <Link href={to("/")} className="hover:text-text">{t.nav.home}</Link>
        <ChevronRight className="size-3" />
        <Link href={to(`/shop?category=${product.category}`)} className="hover:text-text">
          {categoryLabel(t, product.category)}
        </Link>
        <ChevronRight className="size-3" />
        <span className="truncate text-text">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative">
          <ProductGallery images={product.images} name={product.name} videoUrl={product.videoUrl} />
          <WishlistButton product={lite} className="absolute right-3 top-3" />
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">{product.brand}</span>
              {product.condition !== "new" && (
                <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning">
                  {t.conditions[product.condition]}
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight tracking-tight md:text-4xl">{product.name}</h1>
            <div className="flex flex-wrap gap-2 pt-1">
              <CompareButton product={lite} />
              <ShareButton title={product.name} />
            </div>
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-surface p-4">
            {product.dealEndsAt && <DealCountdown endsAt={product.dealEndsAt} />}
            <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
            <p className={`text-sm font-medium ${product.stock > 3 ? "text-success" : product.stock > 0 ? "text-warning" : "text-deal"}`}>
              {product.stock > 3 ? t.product.inStock : product.stock > 0 ? fmt(t.product.onlyLeftSoon, { n: product.stock }) : t.product.soldOut}
            </p>
          </div>

          <AddToCart product={lite} />

          <a
            href={`https://wa.me/${store.whatsapp}?text=${whatsappText}`}
            target="_blank"
            rel="noopener"
            className="flex items-center justify-center gap-2 rounded-2xl border border-border py-3 text-sm font-medium hover:border-success hover:text-success"
          >
            <MessageCircle className="size-4" /> {t.product.askWhatsapp}
          </a>

          <ul className="grid grid-cols-2 gap-2 text-sm">
            <Perk icon={BadgeCheck} text={t.product.perkOriginal} />
            <Perk icon={ShieldCheck} text={product.warranty ? fmt(t.product.perkWarranty, { w: product.warranty }) : t.product.perkWarrantyIncluded} />
            <Perk icon={Truck} text={t.product.perkDelivery} />
            <Perk icon={RotateCcw} text={t.product.perkReturns} />
          </ul>

          {product.description && (
            <section>
              <h2 className="mb-2 font-display text-lg font-semibold">{t.product.about}</h2>
              <p className="whitespace-pre-line leading-relaxed text-muted">{product.description}</p>
            </section>
          )}

          {product.specs.length > 0 && (
            <section>
              <h2 className="mb-2 font-display text-lg font-semibold">{t.product.specs}</h2>
              <dl className="overflow-hidden rounded-2xl border border-border">
                {product.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-[40%_1fr] gap-3 border-b border-border px-4 py-2.5 text-sm last:border-0 odd:bg-surface">
                    <dt className="text-muted">{s.label}</dt>
                    <dd className="font-mono text-[13px]">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-xl font-bold">{t.product.related}</h2>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2">
            {related.map((p) => (
              <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%]">
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Perk({ icon: Icon, text }: { icon: typeof Truck; text: string }) {
  return (
    <li className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2.5">
      <Icon className="size-4 shrink-0 text-accent" />
      {text}
    </li>
  );
}

/** Structured data so Google can show price and stock in search results. */
function ProductJsonLd({ product, url }: { product: Product; url: string }) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    description: product.description,
    image: product.images.map((i) => new URL(i, base).toString()),
    sku: String(product.id),
    offers: {
      "@type": "Offer",
      priceCurrency: "RWF",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition:
        product.condition === "new" ? "https://schema.org/NewCondition" : product.condition === "refurbished" ? "https://schema.org/RefurbishedCondition" : "https://schema.org/UsedCondition",
      url: new URL(url, base).toString(),
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-10 lg:grid-cols-2">
      <div className="skeleton aspect-[4/3] rounded-3xl" />
      <div className="space-y-4">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-10 w-4/5 rounded" />
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-14 rounded-2xl" />
      </div>
    </div>
  );
}
