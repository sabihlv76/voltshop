"use server";

import { redirect } from "next/navigation";
import { findOrderForTracking } from "@/lib/orders";
import { normalizeRwandaPhone } from "@/lib/phone";
import { defaultLocale, isLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export type TrackState = { error?: string; number?: string; phone?: string };

export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const lang = String(formData.get("lang") ?? "");
  const locale = isLocale(lang) ? lang : defaultLocale;
  const rawNumber = String(formData.get("number") ?? "").slice(0, 20);
  const rawPhone = String(formData.get("phone") ?? "").slice(0, 20);
  const number = Number(rawNumber.replace(/\D/g, ""));
  const phone = normalizeRwandaPhone(rawPhone);
  const found = Number.isSafeInteger(number) && number > 0 && phone ? await findOrderForTracking(number, phone) : null;
  if (!found) return { error: getDictionary(locale).track.notFound, number: rawNumber, phone: rawPhone };
  redirect(localePath(locale, `/order/${found.id}`));
}
