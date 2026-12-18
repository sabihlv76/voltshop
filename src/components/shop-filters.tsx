"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { categories } from "@/lib/config";
import { useI18n } from "@/i18n/client";
import { CategoryIcon } from "./category-icon";

const sorts = ["new", "popular", "price-asc", "price-desc"] as const;

export function ShopFilters() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const { t } = useI18n();
  const [q, setQ] = useState(params.get("q") ?? "");
  const category = params.get("category") ?? "";
  const sort = params.get("sort") ?? "new";

  function update(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    startTransition(() => router.replace(`${pathname}?${sp.toString()}`, { scroll: false }));
  }

  // Search as you type, with a short delay.
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update({ q: q.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className={`space-y-3 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="flex gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 focus-within:border-accent">
          <Search className="size-4 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.shop.searchPlaceholder}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
            type="search"
            enterKeyHint="search"
          />
          {q && (
            <button aria-label={t.shop.clearSearch} onClick={() => setQ("")}>
              <X className="size-4 text-muted" />
            </button>
          )}
        </label>
        <select
          aria-label={t.shop.sortLabel}
          value={sort}
          onChange={(e) => update({ sort: e.target.value === "new" ? "" : e.target.value })}
          className="rounded-full border border-border bg-surface px-3 text-sm outline-none focus:border-accent"
        >
          {sorts.map((s) => (
            <option key={s} value={s}>
              {t.shop.sorts[s]}
            </option>
          ))}
        </select>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <Chip active={!category} onClick={() => update({ category: "" })}>
          {t.shop.all}
        </Chip>
        {categories.map((c) => (
          <Chip key={c.slug} active={category === c.slug} onClick={() => update({ category: c.slug })}>
            <CategoryIcon slug={c.slug} className="size-4" /> {t.categories[c.slug]}
          </Chip>
        ))}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
        active ? "border-accent bg-accent text-white" : "border-border bg-surface text-muted hover:text-text"
      }`}
    >
      {children}
    </button>
  );
}
