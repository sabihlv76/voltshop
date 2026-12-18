"use client";

import { useActionState } from "react";
import { AlertCircle, Hash, Loader2, Phone, Search } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { trackOrder, type TrackState } from "./actions";

export function TrackForm() {
  const { t, locale } = useI18n();
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={action} className="space-y-4 rounded-2xl border border-border bg-surface p-5 md:p-6">
      <input type="hidden" name="lang" value={locale} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          {t.track.number}
          <span className="relative">
            <Hash className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              name="number"
              required
              inputMode="numeric"
              defaultValue={state.number}
              placeholder={t.track.numberPlaceholder}
              className="h-11 w-full rounded-xl border border-border bg-bg pl-9 pr-3 outline-none focus:border-accent"
            />
          </span>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          {t.track.phone}
          <span className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              name="phone"
              required
              type="tel"
              autoComplete="tel"
              defaultValue={state.phone}
              placeholder="07X XXX XXXX"
              className="h-11 w-full rounded-xl border border-border bg-bg pl-9 pr-3 outline-none focus:border-accent"
            />
          </span>
        </label>
      </div>
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-deal/10 p-3 text-sm text-deal">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {state.error}
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">{t.track.hint}</p>
        <button
          disabled={pending}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          {t.track.submit}
        </button>
      </div>
    </form>
  );
}
