"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows, X } from "lucide-react";
import { actions, useStore, MAX_COMPARE } from "@/lib/client-store";

/** Floating bar that appears once a shopper picks products to compare. */
export function CompareBar() {
  const items = useStore((s) => s.compare);
  const pathname = usePathname();
  if (items.length === 0 || pathname.startsWith("/compare") || pathname.startsWith("/discover")) return null;
  // On product pages the phone layout has a sticky buy bar, so sit above it.
  const bottom = pathname.startsWith("/product/")
    ? "bottom-[calc(136px+env(safe-area-inset-bottom))]"
    : "bottom-[calc(72px+env(safe-area-inset-bottom))]";
  return (
    <div className={`fixed inset-x-3 ${bottom} z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-accent/40 bg-surface-2/95 p-2.5 pl-4 shadow-xl backdrop-blur md:bottom-6`}>
      <GitCompareArrows className="size-5 shrink-0 text-accent" />
      <p className="flex-1 text-sm">
        <b>{items.length}</b>/{MAX_COMPARE} selected to compare
      </p>
      <button aria-label="Clear compare list" onClick={actions.clearCompare} className="p-1 text-muted hover:text-text">
        <X className="size-4" />
      </button>
      <Link
        href="/compare"
        className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
      >
        Compare
      </Link>
    </div>
  );
}
