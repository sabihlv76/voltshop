"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Search, ShoppingBag, Zap } from "lucide-react";
import { useState } from "react";
import { cartCount, useStore } from "@/lib/client-store";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?sort=popular", label: "Deals" },
  { href: "/compare", label: "Compare" },
];

export function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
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
  const pathname = usePathname();
  const router = useRouter();
  const [q, setQ] = useState("");


  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <Logo name={storeName} />
        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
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
            router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <label className="flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 focus-within:border-accent">
            <Search className="size-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search phones, laptops, brands…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            />
          </label>
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Link
            href="/shop"
            aria-label="Search"
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text md:hidden"
          >
            <Search className="size-5" />
          </Link>
          <ThemeToggle />
          <Link
            href="/wishlist"
            aria-label={`Wishlist (${wishCount})`}
            className="relative hidden size-10 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-text md:grid"
          >
            <Heart className="size-5" />
            {wishCount > 0 && <Badge n={wishCount} />}
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart (${count} items)`}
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
