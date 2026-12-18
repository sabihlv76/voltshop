"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useI18n, useLocalPath } from "@/i18n/client";
import { LOCALE_COOKIE, localeNames, localePath, locales } from "@/i18n/config";

/** Language menu (English / Kinyarwanda / Français) that keeps the shopper on the same page. */
export function LanguageSwitcher({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const { locale, t } = useI18n();
  const path = useLocalPath();
  const query = useSearchParams().toString();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={box} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.nav.language}: ${localeNames[locale]}`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold uppercase tracking-wide text-muted transition hover:bg-surface-2 hover:text-text"
      >
        <Globe className="size-4" strokeWidth={1.75} />
        {compact ? locale : localeNames[locale]}
        <ChevronDown className={`size-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul role="menu" className="absolute right-0 top-full z-50 mt-1.5 w-44 overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-xl shadow-black/10">
          {locales.map((l) => (
            <li key={l} role="none">
              <Link
                role="menuitem"
                href={localePath(l, path) + (query ? `?${query}` : "")}
                hrefLang={l}
                lang={l}
                prefetch={false}
                onClick={() => {
                  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
                  setOpen(false);
                }}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm normal-case hover:bg-surface-2 ${l === locale ? "font-semibold text-accent" : "text-text"}`}
              >
                {localeNames[l]}
                {l === locale && <Check className="size-4" />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
