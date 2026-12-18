import type { Product } from "@/lib/products";
import type { Locale } from "./config";

/**
 * Common spec labels in Kinyarwanda and French. Labels typed in the admin portal
 * that aren't listed here are shown as they are; add more as you need them.
 */
const specLabels: Record<string, { rw: string; fr: string }> = {
  Display: { rw: "Ecran", fr: "Écran" },
  Storage: { rw: "Ububiko", fr: "Stockage" },
  RAM: { rw: "RAM", fr: "RAM" },
  Memory: { rw: "Ububiko bw'agateganyo", fr: "Mémoire" },
  Camera: { rw: "Kamera", fr: "Appareil photo" },
  Selfie: { rw: "Kamera y'imbere", fr: "Caméra selfie" },
  Battery: { rw: "Batiri", fr: "Batterie" },
  Charging: { rw: "Gusharija", fr: "Charge" },
  Network: { rw: "Umuyoboro", fr: "Réseau" },
  Chip: { rw: "Chip", fr: "Puce" },
  CPU: { rw: "Porosesa", fr: "Processeur" },
  Graphics: { rw: "Ikarita y'amashusho", fr: "Carte graphique" },
  OS: { rw: "Sisitemu", fr: "Système" },
  "Smart OS": { rw: "Sisitemu ya Smart TV", fr: "Système Smart TV" },
  Port: { rw: "Aho bacomeka", fr: "Port" },
  Ports: { rw: "Aho bacomeka", fr: "Ports" },
  Connector: { rw: "Umuhuza", fr: "Connecteur" },
  Connectivity: { rw: "Guhuza", fr: "Connectivité" },
  Type: { rw: "Ubwoko", fr: "Type" },
  ANC: { rw: "Kugabanya urusaku", fr: "Réduction de bruit" },
  "Noise cancelling": { rw: "Kugabanya urusaku", fr: "Réduction de bruit" },
  Size: { rw: "Ingano", fr: "Taille" },
  Weight: { rw: "Uburemere", fr: "Poids" },
  Resolution: { rw: "Ubwiza bw'ishusho", fr: "Résolution" },
  HDMI: { rw: "HDMI", fr: "HDMI" },
  Edition: { rw: "Verisiyo", fr: "Édition" },
  Capacity: { rw: "Ubushobozi", fr: "Capacité" },
  Output: { rw: "Ingufu zisohoka", fr: "Sortie" },
  Power: { rw: "Ingufu", fr: "Puissance" },
  Compatibility: { rw: "Bikorana na", fr: "Compatibilité" },
  "Works with": { rw: "Bikorana na", fr: "Compatible avec" },
  "Water resistance": { rw: "Kudinjirwamo n'amazi", fr: "Résistance à l'eau" },
  Waterproof: { rw: "Kudinjirwamo n'amazi", fr: "Étanchéité" },
};

export function specLabel(label: string, locale: Locale) {
  return locale === "en" ? label : (specLabels[label]?.[locale] ?? label);
}

/** "12 months" → "amezi 12" / "12 mois"; other text is kept. */
export function warrantyText(warranty: string, locale: Locale) {
  const m = warranty.trim().match(/^(\d+)\s*(months?|years?)$/i);
  if (!m || locale === "en") return warranty;
  const n = Number(m[1]);
  const years = m[2].toLowerCase().startsWith("year");
  if (locale === "rw") return years ? (n === 1 ? "umwaka 1" : `imyaka ${n}`) : n === 1 ? "ukwezi 1" : `amezi ${n}`;
  return years ? `${n} an${n > 1 ? "s" : ""}` : `${n} mois`;
}

/**
 * The product as shoppers in `locale` see it: the admin's Kinyarwanda / French
 * name and description when there are any, translated spec labels and warranty.
 */
export function localizeProduct(product: Product, locale: Locale): Product {
  if (locale === "en") return product;
  const tr = product.translations?.[locale] ?? {};
  return {
    ...product,
    name: tr.name?.trim() || product.name,
    description: tr.description?.trim() || product.description,
    specs: product.specs.map((s) => ({ ...s, label: specLabel(s.label, locale) })),
    warranty: warrantyText(product.warranty, locale),
  };
}
