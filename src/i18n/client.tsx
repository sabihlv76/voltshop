"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { localePath, stripLocale, type Locale } from "./config";
import type { Dictionary } from "./dictionaries";

const I18nContext = createContext<{ locale: Locale; t: Dictionary } | null>(null);

export function I18nProvider({ locale, t, children }: { locale: Locale; t: Dictionary; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, t }}>{children}</I18nContext.Provider>;
}

/** Text for the current language, plus `href()` to build links that stay in it. */
export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  const { locale, t } = ctx;
  return { locale, t, href: (path: string) => localePath(locale, path) };
}

/** The current path without its language prefix ("/rw/shop" → "/shop"). */
export function useLocalPath() {
  return stripLocale(usePathname());
}
