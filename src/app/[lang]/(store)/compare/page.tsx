"use client";

import Image from "next/image";
import Link from "next/link";
import { GitCompareArrows, X } from "lucide-react";
import { actions, useStore, MAX_COMPARE } from "@/lib/client-store";
import { formatPrice } from "@/lib/format";
import { QuickAddButton } from "@/components/card-actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

export default function ComparePage() {
  const items = useStore((s) => s.compare);
  const { t, href } = useI18n();
  const labels = Array.from(new Set(items.flatMap((p) => p.specs.map((s) => s.label))));
  const lowest = items.length > 1 ? Math.min(...items.map((p) => p.price)) : -1;

  if (items.length === 0) {
    return (
      <div className="mx-auto grid max-w-md place-items-center gap-3 px-4 py-24 text-center text-muted">
        <GitCompareArrows className="size-9" />
        <h1 className="font-display text-2xl font-bold text-text">{t.compare.emptyTitle}</h1>
        <p>{fmt(t.compare.emptyText, { n: MAX_COMPARE })}</p>
        <Link href={href("/shop?category=phones")} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white">
          {t.compare.comparePhones}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">{t.compare.title}</h1>
        <button onClick={actions.clearCompare} className="text-sm text-muted hover:text-text">
          {t.compare.clear}
        </button>
      </div>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <table className="w-full min-w-[560px] table-fixed border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th className="w-28 md:w-40" />
              {items.map((p) => (
                <th key={p.id} className="p-2 text-left align-top font-normal">
                  <div className="relative space-y-2 rounded-2xl border border-border bg-surface p-3">
                    <button
                      aria-label={fmt(t.compare.remove, { name: p.name })}
                      onClick={() => actions.toggleCompare(p)}
                      className="absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-full bg-black/50 text-white"
                    >
                      <X className="size-3.5" />
                    </button>
                    <Link href={href(`/product/${p.slug}`)} className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-surface-2">
                      {p.image && <Image src={p.image} alt={p.name} fill sizes="200px" className="object-cover" />}
                    </Link>
                    <p className="line-clamp-2 font-medium">{p.name}</p>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`price font-display font-bold ${p.price === lowest ? "text-success" : ""}`}>{formatPrice(p.price)}</span>
                      <QuickAddButton product={p} />
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <CompareRow label={t.compare.brand} values={items.map((p) => p.brand)} />
            <CompareRow label={t.compare.availability} values={items.map((p) => (p.stock > 0 ? t.product.inStock : t.product.soldOut))} />
            {labels.map((label) => (
              <CompareRow key={label} label={label} values={items.map((p) => p.specs.find((s) => s.label === label)?.value ?? "—")} mono />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CompareRow({ label, values, mono = false }: { label: string; values: string[]; mono?: boolean }) {
  const differs = new Set(values).size > 1;
  return (
    <tr className="odd:[&>td]:bg-surface">
      <td className="rounded-l-xl px-3 py-2.5 text-muted">{label}</td>
      {values.map((v, i) => (
        <td key={i} className={`px-3 py-2.5 last:rounded-r-xl ${mono ? "font-mono text-[13px]" : ""} ${differs ? "" : "text-muted"}`}>
          {v}
        </td>
      ))}
    </tr>
  );
}
