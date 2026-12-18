"use client";

import { Flame } from "lucide-react";
import { useNow } from "@/lib/use-client";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

function parts(ms: number, daysFormat: string) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return d > 0 ? fmt(daysFormat, { d, h: pad(h), m: pad(m) }) : `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

/** Live countdown. Renders nothing until mounted so server and browser HTML match. */
export function DealCountdown({ endsAt, compact = false }: { endsAt: string; compact?: boolean }) {
  const now = useNow();
  const { t } = useI18n();
  const end = new Date(endsAt).getTime();
  if (now === null || end <= now) return null;
  return (
    <span
      className={`price inline-flex items-center gap-1 rounded-full bg-deal font-semibold text-white ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
    >
      <Flame className={compact ? "size-3" : "size-3.5"} />
      {compact ? parts(end - now, t.product.days) : fmt(t.product.dealEndsIn, { time: parts(end - now, t.product.days) })}
    </span>
  );
}
