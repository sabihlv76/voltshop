import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Clock, Mail, MessageCircle, Phone } from "lucide-react";
import { store } from "@/lib/config";
import { fmt, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getPages, type InfoDoc } from "@/i18n/pages";

type LinkKey = keyof Dictionary["footer"]["links"];

const HELP_LINKS: { key: LinkKey; path: string }[] = [
  { key: "faq", path: "/faq" },
  { key: "delivery", path: "/delivery" },
  { key: "returns", path: "/returns" },
  { key: "track", path: "/track" },
  { key: "contact", path: "/contact" },
  { key: "about", path: "/about" },
  { key: "privacy", path: "/privacy" },
  { key: "terms", path: "/terms" },
];

export function whatsappLink(text: string) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** Page frame for the help and company pages: title band, side menu and a contact box. */
export function InfoShell({
  t,
  locale,
  current,
  title,
  lead,
  updated,
  children,
}: {
  t: Dictionary;
  locale: Locale;
  current: string;
  title: string;
  lead: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-xs text-muted">
            <Link href={localePath(locale, "/")} className="hover:text-text">
              {t.nav.home}
            </Link>
            <ChevronRight className="size-3.5" />
            <Link href={localePath(locale, "/faq")} className="hover:text-text">
              {t.info.helpCentre}
            </Link>
            <ChevronRight className="size-3.5" />
            <span className="text-text">{title}</span>
          </nav>
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-base text-muted md:text-lg">{lead}</p>
          {updated && <p className="mt-3 text-xs text-muted">{fmt(t.info.updated, { date: updated })}</p>}
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[220px_1fr] md:py-12">
        <aside className="order-2 space-y-6 md:order-1">
          <nav aria-label={t.info.helpCentre} className="md:sticky md:top-32">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted">{t.info.helpCentre}</p>
            <ul className="grid gap-0.5">
              {HELP_LINKS.map((l) => {
                const active = l.path === current;
                return (
                  <li key={l.key}>
                    <Link
                      href={localePath(locale, l.path)}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-lg px-3 py-2 text-sm transition ${
                        active ? "bg-accent/10 font-semibold text-accent" : "text-muted hover:bg-surface-2 hover:text-text"
                      }`}
                    >
                      {t.footer.links[l.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
        <div className="order-1 min-w-0 space-y-8 md:order-2">
          {children}
          <HelpBox t={t} locale={locale} />
        </div>
      </div>
    </div>
  );
}

/** The sections of a policy-style page. */
export function InfoSections({ doc }: { doc: InfoDoc }) {
  return (
    <div className="space-y-8">
      {doc.sections.map((s) => (
        <section key={s.title} className="space-y-3">
          <h2 className="font-display text-xl font-semibold tracking-tight">{s.title}</h2>
          {s.paragraphs?.map((p) => (
            <p key={p} className="leading-relaxed text-text/85">
              {p}
            </p>
          ))}
          {s.list && (
            <ul className="space-y-2">
              {s.list.map((item) => (
                <li key={item} className="flex gap-3 leading-relaxed text-text/85">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

export function HelpBox({ t, locale }: { t: Dictionary; locale: Locale }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-ink p-6 text-white md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-display text-lg font-semibold">{t.info.needHelp}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70">
          <Clock className="size-4" />
          {t.info.needHelpText}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <a
          href={whatsappLink(getPages(locale).contact.whatsappText)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white"
        >
          <MessageCircle className="size-4" />
          {t.info.chat}
        </a>
        <a href={`tel:${store.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/15">
          <Phone className="size-4" />
          {t.info.call}
        </a>
        <a href={`mailto:${store.email}`} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/15">
          <Mail className="size-4" />
          {t.info.email}
        </a>
      </div>
    </div>
  );
}
