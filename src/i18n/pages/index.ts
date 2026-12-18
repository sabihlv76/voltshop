import { store } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import { fmt, type Locale } from "../config";
import { en, type PagesContent } from "./en";
import { rw } from "./rw";
import { fr } from "./fr";

export type { InfoDoc, InfoSection, FaqDoc, ContactDoc, PagesContent } from "./en";

const content: Record<Locale, PagesContent> = { en, rw, fr };

const vars = {
  store: store.name,
  phone: store.phone,
  email: store.email,
  address: store.address,
  kigaliFee: formatPrice(store.deliveryFeeKigali),
  provincesFee: formatPrice(store.deliveryFeeProvinces),
  freeFrom: formatPrice(store.freeDeliveryFrom),
  momoCode: store.momoPayCode,
};

function fill<T>(value: T): T {
  if (typeof value === "string") return fmt(value, vars) as T;
  if (Array.isArray(value)) return value.map(fill) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v)])) as T;
  }
  return value;
}

const filled = new Map<Locale, PagesContent>();

/** The help and company pages' text, with the store's details filled in. */
export function getPages(locale: Locale): PagesContent {
  let pages = filled.get(locale);
  if (!pages) {
    pages = fill(content[locale]);
    filled.set(locale, pages);
  }
  return pages;
}
