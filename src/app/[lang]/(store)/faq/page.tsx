import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { alternates, getT } from "@/i18n/server";
import { getPages } from "@/i18n/pages";
import { InfoShell } from "@/components/info-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  const doc = getPages(locale).faq;
  return { title: doc.title, description: doc.description, alternates: alternates(locale, "/faq") };
}

export default async function FaqPage() {
  const { t, locale } = await getT();
  const doc = getPages(locale).faq;
  // FAQPage structured data helps Google show the answers in search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: doc.groups.flatMap((g) =>
      g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
    ),
  };
  return (
    <InfoShell t={t} locale={locale} current="/faq" title={doc.title} lead={doc.lead}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {doc.groups.map((g) => (
        <section key={g.title} className="space-y-3">
          <h2 className="font-display text-xl font-semibold tracking-tight">{g.title}</h2>
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {g.items.map((i) => (
              <details key={i.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
                  {i.q}
                  <ChevronDown className="size-4 shrink-0 text-muted transition group-open:rotate-180" />
                </summary>
                <p className="px-5 pb-5 leading-relaxed text-text/80">{i.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </InfoShell>
  );
}
