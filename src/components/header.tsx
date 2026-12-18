"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Flame, Heart, LayoutGrid, Phone, Search, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { cartCount, useStore } from "@/lib/client-store";
import { categories, store } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { useI18n, useLocalPath } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { Wordmark } from "./logo";
import { CategoryIcon } from "./category-icon";

export function Logo({ name }: { name: string }) {
  const { href } = useI18n();
  return (
    <Link href={href("/")} aria-label={name} className="shrink-0">
      <Wordmark name={name} />
    </Link>
  );
}

export function Header({ storeName }: { storeName: string }) {
  const count = useStore(cartCount);
  const wishCount = useStore((s) => s.wishlist.length);
  const pathname = useLocalPath();
  const router = useRouter();
  const { t, href } = useI18n();
  const [q, setQ] = useState("");

  return (
    // The announcement bar scrolls away; the rest stays pinned (top: -36px = its height).
    <header className="sticky -top-9 z-40">
      {/* Announcement bar */}
      <div className="bg-ink text-white/85">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-4 text-xs md:justify-between">
          <p className="flex min-w-0 items-center gap-2">
            <Truck className="size-3.5 shrink-0 text-spark" />
            <span className="truncate">{fmt(t.nav.announce, { amount: formatPrice(store.freeDeliveryFrom) })}</span>
          </p>
          <div className="hidden items-center gap-5 md:flex">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-spark" /> {t.nav.original}
            </span>
            <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:text-white">
              <Phone className="size-3.5" /> {store.phone}
            </a>
            <Link href={href("/track")} className="hover:text-white">
              {t.nav.trackOrder}
            </Link>
            <Link href={href("/faq")} className="hover:text-white">
              {t.nav.help}
            </Link>
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="border-b border-border bg-surface/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 md:h-[72px] md:gap-6">
          <Logo name={storeName} />
          <form
            role="search"
            className="hidden flex-1 md:block"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(href(`/shop?q=${encodeURIComponent(q.trim())}`));
            }}
          >
            <label className="flex h-11 items-center gap-2 rounded-full border border-border bg-bg pl-4 pr-1.5 transition focus-within:border-accent focus-within:bg-surface focus-within:ring-4 focus-within:ring-accent/10">
              <Search className="size-4 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
              />
              <button className="rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white hover:bg-accent-hover">
                {t.nav.search}
              </button>
            </label>
          </form>
          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <Link
              href={href("/shop")}
              aria-label={t.nav.search}
              className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text md:hidden"
            >
              <Search className="size-5" />
            </Link>
            <LanguageSwitcher compact />
            <ThemeToggle />
            <Link
              href={href("/wishlist")}
              aria-label={fmt(t.nav.wishlistCount, { n: wishCount })}
              className="relative hidden size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text md:grid"
            >
              <Heart className="size-5" />
              {wishCount > 0 && <Badge n={wishCount} />}
            </Link>
            <Link
              href={href("/cart")}
              aria-label={fmt(t.nav.cartCount, { n: count })}
              className="relative grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text"
            >
              <ShoppingBag className="size-5" />
              {count > 0 && <Badge n={count} />}
            </Link>
          </div>
        </div>

        {/* Category bar (desktop) */}
        <nav aria-label={t.nav.categories} className="hidden border-t border-border lg:block">
          <ul className="no-scrollbar mx-auto flex h-11 max-w-7xl items-center gap-1 overflow-x-auto px-4 text-sm">
            <NavItem href={href("/categories")} active={pathname === "/categories"} icon={<LayoutGrid className="size-4" />}>
              {t.nav.allCategories}
            </NavItem>
            <li className="mx-1 h-5 w-px bg-border" aria-hidden />
            {categories.map((c) => (
              <NavItem key={c.slug} href={href(`/shop?category=${c.slug}`)} icon={<CategoryIcon slug={c.slug} className="size-4" />}>
                {t.categories[c.slug]}
              </NavItem>
            ))}
            <li className="ml-auto" />
            <NavItem href={href("/discover")} icon={<Compass className="size-4" />}>
              {t.nav.discover}
            </NavItem>
            <NavItem href={href("/deals")} active={pathname === "/deals"} icon={<Flame className="size-4" />} highlight>
              {t.nav.deals}
            </NavItem>
          </ul>
        </nav>
      </div>
    </header>
  );
}

function NavItem({
  href,
  icon,
  active = false,
  highlight = false,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  active?: boolean;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition ${
          highlight ? "text-deal hover:bg-deal/10" : active ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2 hover:text-text"
        }`}
      >
        {icon}
        {children}
      </Link>
    </li>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="price absolute right-0.5 top-0.5 grid min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4.5 text-white ring-2 ring-surface">
      {n > 99 ? "99+" : n}
    </span>
  );
}
