import Link from "next/link";
import { SearchX } from "lucide-react";
import { getT } from "@/i18n/server";
import { localePath } from "@/i18n/config";

export default async function NotFound() {
  const { t, locale } = await getT();
  return (
    <main className="mx-auto grid max-w-md flex-1 place-items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-surface-2">
        <SearchX className="size-7 text-muted" />
      </span>
      <h1 className="font-display text-2xl font-bold">{t.notFound.title}</h1>
      <p className="text-muted">{t.notFound.text}</p>
      <Link href={localePath(locale, "/shop")} className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
        {t.notFound.back}
      </Link>
    </main>
  );
}
