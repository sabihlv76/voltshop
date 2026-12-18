import { WifiOff } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/i18n/server";
import { localePath } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t.meta.offlineTitle, robots: { index: false } };
}

export default async function OfflinePage() {
  const { t, locale } = await getT();
  return (
    <div className="mx-auto grid max-w-md place-items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-surface-2">
        <WifiOff className="size-7 text-muted" />
      </span>
      <h1 className="font-display text-2xl font-bold">{t.offline.title}</h1>
      <p className="text-muted">{t.offline.text}</p>
      <Link href={localePath(locale, "/")} className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
        {t.offline.retry}
      </Link>
    </div>
  );
}
