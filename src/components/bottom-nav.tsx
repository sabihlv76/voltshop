"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, House, ShoppingBag, Store } from "lucide-react";
import { cartCount, useStore } from "@/lib/client-store";

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/shop", label: "Shop", icon: Store },
  { href: "/wishlist", label: "Saved", icon: Heart },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
];

/** App-style tab bar on phones. */
export function BottomNav() {
  const pathname = usePathname();
  const count = useStore(cartCount);
  const onDiscover = pathname.startsWith("/discover");
  return (
    <nav
      className={`pb-safe fixed inset-x-0 bottom-0 z-50 border-t md:hidden ${
        onDiscover ? "border-white/10 bg-black/70 text-white backdrop-blur-xl" : "border-border bg-bg/90 backdrop-blur-xl"
      }`}
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${
                  active ? "text-accent" : onDiscover ? "text-white/70" : "text-muted"
                }`}
              >
                <Icon className={`size-5.5 ${active ? "stroke-[2.4]" : ""}`} />
                {label}
                {href === "/cart" && count > 0 && (
                  <span className="price absolute left-1/2 top-1.5 ml-2 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-white">
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
