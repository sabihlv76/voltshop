import type { Metadata } from "next";
import { alternates, getT } from "@/i18n/server";
import { getPages } from "@/i18n/pages";
import { InfoSections, InfoShell } from "@/components/info-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  const doc = getPages(locale).privacy;
  return { title: doc.title, description: doc.description, alternates: alternates(locale, "/privacy") };
}

export default async function PrivacyPage() {
  const { t, locale } = await getT();
  const doc = getPages(locale).privacy;
  return (
    <InfoShell t={t} locale={locale} current="/privacy" title={doc.title} lead={doc.lead} updated={doc.updated}>
      <InfoSections doc={doc} />
    </InfoShell>
  );
}
