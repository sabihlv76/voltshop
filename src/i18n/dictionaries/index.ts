import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { rw } from "./rw";
import { fr } from "./fr";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { en, rw, fr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Translated category name, falling back to the slug for unknown categories. */
export function categoryLabel(t: Dictionary, slug: string) {
  return (t.categories as Record<string, string>)[slug] ?? slug;
}
