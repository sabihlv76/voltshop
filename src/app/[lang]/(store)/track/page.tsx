import type { Metadata } from "next";
import { alternates, getT } from "@/i18n/server";
import { InfoShell } from "@/components/info-page";
import { TrackForm } from "./track-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return { title: t.track.title, description: t.track.description, alternates: alternates(locale, "/track"), robots: { index: false } };
}

export default async function TrackPage() {
  const { t, locale } = await getT();
  return (
    <InfoShell t={t} locale={locale} current="/track" title={t.track.title} lead={t.track.lead}>
      <TrackForm />
    </InfoShell>
  );
}
