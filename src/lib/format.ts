const rwf = new Intl.NumberFormat("en-RW", { maximumFractionDigits: 0 });

/** Formats an amount in Rwandan francs, e.g. "RWF 1,250,000". */
export function formatPrice(amount: number) {
  return `RWF ${rwf.format(Math.round(amount))}`;
}

export function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
