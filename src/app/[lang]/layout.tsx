import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { store } from "@/lib/config";
import { HtmlShell, baseMetadata, baseViewport } from "@/components/html-shell";
import { I18nProvider } from "@/i18n/client";
import { htmlLang, isLocale, locales, ogLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import "../globals.css";

// Every page is built once per language: /… (English) and /rw/… (Kinyarwanda).
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata(props: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await props.params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    ...baseMetadata,
    title: { default: `${store.name} · ${t.meta.tagline}`, template: `%s · ${store.name}` },
    description: t.meta.description,
    openGraph: { type: "website", siteName: store.name, locale: ogLocale[lang] },
  };
}

export const viewport = baseViewport;

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <HtmlShell lang={htmlLang[lang]}>
      <I18nProvider locale={lang} t={getDictionary(lang)}>
        {children}
      </I18nProvider>
    </HtmlShell>
  );
}
