"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Languages } from "lucide-react";
import { useI18n, useLocalPath } from "@/i18n/client";
import { LOCALE_COOKIE, localePath } from "@/i18n/config";

/** EN / RW toggle that keeps the shopper on the same page and remembers the choice. */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, t } = useI18n();
  const path = useLocalPath();
  const query = useSearchParams().toString();
  const other = locale === "rw" ? "en" : "rw";
  const target = localePath(other, path) + (query ? `?${query}` : "");
  return (
    <Link
      href={target}
      hrefLang={other}
      lang={other}
      prefetch={false}
      title={t.nav.switchTo}
      aria-label={`${t.nav.language}: ${t.nav.switchTo}`}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`;
      }}
      className={`flex h-10 items-center gap-1 rounded-full px-2.5 text-xs font-semibold text-muted transition hover:bg-surface-2 hover:text-text ${className}`}
    >
      <Languages className="size-4.5" />
      {t.nav.switchToShort}
    </Link>
  );
}
