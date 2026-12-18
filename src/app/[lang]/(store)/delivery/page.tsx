import type { Metadata } from "next";
import { alternates, getT } from "@/i18n/server";
import { getPages } from "@/i18n/pages";
import { InfoSections, InfoShell } from "@/components/info-page";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getT();
  const doc = getPages(locale).delivery;
  return { title: doc.title, description: doc.description, alternates: alternates(locale, "/delivery") };
}

export default async function DeliveryPage() {
  const { t, locale } = await getT();
  const doc = getPages(locale).delivery;
  return (
    <InfoShell t={t} locale={locale} current="/delivery" title={doc.title} lead={doc.lead} updated={doc.updated}>
      <InfoSections doc={doc} />
    </InfoShell>
  );
}
