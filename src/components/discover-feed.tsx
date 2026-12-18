"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GitCompareArrows, Heart, Share2, ShoppingBag, ChevronRight, X } from "lucide-react";
import type { Product } from "@/lib/products";
import { toLite } from "@/lib/lite";
import { actions, useStore, cartCount, MAX_COMPARE } from "@/lib/client-store";
import { Price } from "./price";
import { DealCountdown } from "./deal-countdown";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { categoryLabel } from "@/i18n/dictionaries";
import { toast } from "./toast";

type Tab = "for-you" | "deals";

/** Full-screen vertical feed: one product per screen, swipe up for the next. */
export function DiscoverFeed({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<Tab>("for-you");
  const count = useStore(cartCount);
  const list = tab === "deals" ? products.filter((p) => p.dealEndsAt || (p.compareAtPrice ?? 0) > p.price) : products;
  const scroller = useRef<HTMLDivElement>(null);
  const { t, href } = useI18n();

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [tab]);

  return (
    <div className="relative h-dvh bg-black text-white">
      {/* Top bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-4 pb-6 pt-[max(12px,env(safe-area-inset-top))]">
        <Link href={href("/")} aria-label={t.discover.close} className="grid size-10 place-items-center rounded-full bg-white/10 backdrop-blur">
          <X className="size-5" />
        </Link>
        <div className="flex gap-5 text-sm font-semibold">
          {(["for-you", "deals"] as const).map((tb) => (
            <button
              key={tb}
              onClick={() => setTab(tb)}
              className={`border-b-2 pb-1 transition ${tab === tb ? "border-white" : "border-transparent text-white/60"}`}
            >
              {tb === "for-you" ? t.discover.forYou : t.discover.deals}
            </button>
          ))}
        </div>
        <Link href={href("/cart")} aria-label={fmt(t.nav.cartCount, { n: count })} className="relative grid size-10 place-items-center rounded-full bg-white/10 backdrop-blur">
          <ShoppingBag className="size-5" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-4.5 place-items-center rounded-full bg-[#2F6BFF] px-1 text-[10px] font-bold leading-4.5">
              {count}
            </span>
          )}
        </Link>
      </div>

      <div ref={scroller} className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto overscroll-contain">
        {list.map((p, i) => (
          <Slide key={p.id} product={p} eager={i < 2} />
        ))}
        <section className="grid h-dvh snap-start place-items-center px-8 text-center">
          <div className="space-y-4">
            <p className="font-display text-2xl font-bold">{t.discover.caughtUp}</p>
            <p className="text-white/60">{t.discover.newWeekly}</p>
            <Link href={href("/shop")} className="inline-flex items-center gap-1 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black">
              {t.discover.browseShop} <ChevronRight className="size-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function Slide({ product, eager }: { product: Product; eager: boolean }) {
  const lite = toLite(product);
  const ref = useRef<HTMLElement>(null);
  const liked = useStore((s) => s.wishlist.some((w) => w.id === product.id));
  const comparing = useStore((s) => s.compare.some((w) => w.id === product.id));
  const [burst, setBurst] = useState(0);
  const [photo, setPhoto] = useState(0);
  const lastTap = useRef(0);
  const { t, href } = useI18n();
  const image = product.images[photo] ?? product.images[0];

  // Count a "view" once a slide has been on screen for a moment.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) timer = setTimeout(() => actions.trackView(), 1200);
        else clearTimeout(timer);
      },
      { threshold: 0.7 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  function onTap() {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      // Double-tap: like
      if (!liked) actions.toggleWishlist(lite);
      setBurst((b) => b + 1);
    } else if (product.images.length > 1) {
      // Single tap: next photo
      setTimeout(() => {
        if (Date.now() - lastTap.current >= 300) setPhoto((n) => (n + 1) % product.images.length);
      }, 310);
    }
    lastTap.current = now;
  }

  return (
    <section ref={ref} className="relative h-dvh snap-start snap-always overflow-hidden">
      {image && (
        <>
          <Image src={image} alt="" fill sizes="10vw" className="scale-110 object-cover opacity-50 blur-2xl" aria-hidden />
          <Image
            src={image}
            alt={product.name}
            fill
            priority={eager}
            sizes="100vw"
            className="object-contain [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
            onClick={onTap}
          />
        </>
      )}
      {burst > 0 && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <Heart key={burst} className="animate-burst size-28 fill-[#ff5c39] text-[#ff5c39] drop-shadow-2xl" />
        </div>
      )}

      {product.images.length > 1 && (
        <div className="absolute inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+56px)] z-10 flex justify-center gap-1">
          {product.images.map((_, i) => (
            <span key={i} className={`h-1 rounded-full ${i === photo ? "w-6 bg-white" : "w-3 bg-white/40"}`} />
          ))}
        </div>
      )}

      {/* Right action rail */}
      <div className="absolute bottom-[calc(170px+env(safe-area-inset-bottom))] right-3 z-20 flex flex-col items-center gap-5 md:bottom-28">
        <RailButton
          label={liked ? t.discover.saved : t.discover.save}
          onClick={() => {
            actions.toggleWishlist(lite);
            if (!liked) setBurst((b) => b + 1);
          }}
        >
          <Heart className={`size-7 ${liked ? "fill-[#ff5c39] text-[#ff5c39]" : ""}`} />
        </RailButton>
        <RailButton
          label={t.product.compare}
          onClick={() => {
            if (!actions.toggleCompare(lite)) toast(fmt(t.product.compareMax, { n: MAX_COMPARE }), "error");
          }}
        >
          <GitCompareArrows className={`size-7 ${comparing ? "text-[#6f9bff]" : ""}`} />
        </RailButton>
        <RailButton
          label={t.discover.share}
          onClick={async () => {
            const url = `${window.location.origin}${href(`/product/${product.slug}`)}`;
            if (navigator.share) await navigator.share({ title: product.name, url }).catch(() => {});
            else {
              await navigator.clipboard.writeText(url);
              toast(t.product.linkCopied);
            }
          }}
        >
          <Share2 className="size-7" />
        </RailButton>
      </div>

      {/* Product info */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black via-black/80 to-transparent px-4 pb-[calc(76px+env(safe-area-inset-bottom))] pt-24 md:pb-8">
        <div className="mx-auto max-w-xl space-y-2 pr-14">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium backdrop-blur">
              {categoryLabel(t, product.category)}
            </span>
            {product.dealEndsAt && <DealCountdown endsAt={product.dealEndsAt} compact />}
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/60">{product.brand}</p>
          <h2 className="font-display text-2xl font-bold leading-tight">{product.name}</h2>
          {product.specs.length > 0 && (
            <p className="line-clamp-1 font-mono text-xs text-white/70">
              {product.specs.slice(0, 3).map((s) => s.value).join(" · ")}
            </p>
          )}
          <Price price={product.price} compareAt={product.compareAtPrice} size="lg" />
          <div className="flex gap-2 pt-1">
            <button
              disabled={product.stock <= 0}
              onClick={() => {
                actions.addToCart(lite);
                toast(t.product.added);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2F6BFF] py-3 text-sm font-semibold shadow-lg shadow-[#2F6BFF]/40 active:scale-[0.98] disabled:bg-white/20"
            >
              <ShoppingBag className="size-4" /> {product.stock > 0 ? t.product.addToCart : t.product.soldOut}
            </button>
            <Link
              href={href(`/product/${product.slug}`)}
              className="flex items-center justify-center gap-1 rounded-xl border border-white/25 px-4 text-sm font-semibold backdrop-blur hover:bg-white/10"
            >
              {t.discover.details} <ChevronRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1 text-[11px] font-semibold drop-shadow-lg">
      <span className="grid size-12 place-items-center rounded-full bg-black/30 backdrop-blur">{children}</span>
      {label}
    </button>
  );
}
