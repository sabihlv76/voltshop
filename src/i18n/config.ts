// Languages the storefront is available in. Every store page lives under its language:
// /en/shop, /rw/shop and /fr/shop. Old addresses without one (/shop) redirect to the shopper's
// language. The admin portal stays in English.
export const locales = ["en", "rw", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Cookie that remembers the language a shopper picked. */
export const LOCALE_COOKIE = "volt_lang";

/** Each language's name in that language, for the language menu. */
export const localeNames: Record<Locale, string> = { en: "English", rw: "Kinyarwanda", fr: "Français" };
/** Values for <html lang> and Open Graph. */
export const htmlLang: Record<Locale, string> = { en: "en", rw: "rw", fr: "fr" };
export const ogLocale: Record<Locale, string> = { en: "en_RW", rw: "rw_RW", fr: "fr_RW" };

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Turns a path like "/shop?q=x" into the address for a language ("/rw/shop?q=x"). */
export function localePath(locale: Locale, path: string) {
  return path === "/" ? `/${locale}` : path.startsWith("/?") ? `/${locale}${path.slice(1)}` : `/${locale}${path}`;
}

/** Removes a language prefix: "/rw/shop" → "/shop", "/en" → "/". */
export function stripLocale(pathname: string) {
  const m = pathname.match(/^\/(en|rw|fr)(?=\/|$)/);
  if (!m) return pathname;
  return pathname.slice(m[0].length) || "/";
}

/** Fills {placeholders}: fmt("Only {n} left", { n: 2 }) → "Only 2 left". */
export function fmt(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}
