"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Search, ShoppingBag, Zap } from "lucide-react";
import { useState } from "react";
import { cartCount, useStore } from "@/lib/client-store";
import { useI18n, useLocalPath } from "@/i18n/client";
import { fmt } from "@/i18n/config";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";

export function Logo({ name }: { name: string }) {
  const { href } = useI18n();
  return (
    <Link href={href("/")} className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-[#2F6BFF] to-[#7A3CFF] text-white">
        <Zap className="size-4.5 fill-white" />
      </span>
      {name}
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
  const nav = [
    { href: "/", label: t.nav.home },
    { href: "/discover", label: t.nav.discover },
    { href: "/shop", label: t.nav.shop },
    { href: "/shop?sort=popular", label: t.nav.deals },
    { href: "/compare", label: t.nav.compare },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Logo name={storeName} />
        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={href(n.href)}
              className={`rounded-full px-3 py-1.5 text-sm transition hover:text-text ${
                pathname === n.href ? "bg-surface-2 text-text" : "text-muted"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <form
          role="search"
          className="ml-auto hidden max-w-sm flex-1 md:block"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(href(`/shop?q=${encodeURIComponent(q.trim())}`));
          }}
        >
          <label className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 focus-within:border-accent">
            <Search className="size-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Link
            href={href("/shop")}
            aria-label={t.nav.search}
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text md:hidden"
          >
            <Search className="size-5" />
          </Link>
          <LanguageSwitcher />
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
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="price absolute right-0.5 top-0.5 grid min-w-4.5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4.5 text-white">
      {n > 99 ? "99+" : n}
    </span>
  );
}
