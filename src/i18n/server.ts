import { lang } from "next/root-params";
import type { Metadata } from "next";
import { defaultLocale, isLocale, localePath, locales, type Locale } from "./config";
import { getDictionary } from "./dictionaries";

/** The language of the page being rendered (Server Components only). */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : defaultLocale;
}

/** The current page's text, for Server Components. */
export async function getT() {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}

/** canonical + hreflang links so Google shows each language to the right people. */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])),
      // The address without a language redirects each visitor to theirs.
      "x-default": path,
    },
  };
}
