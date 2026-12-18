import { discountPercent, formatPrice } from "@/lib/format";

export function Price({
  price,
  compareAt,
  size = "md",
}: {
  price: number;
  compareAt?: number | null;
  size?: "sm" | "md" | "lg";
}) {
  const off = discountPercent(price, compareAt);
  const main = size === "lg" ? "text-3xl" : size === "sm" ? "text-sm" : "text-base";
  return (
    <div className="price flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`${main} font-display font-bold tracking-tight`}>{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <span className="text-xs text-muted line-through">{formatPrice(compareAt!)}</span>
          <span className="rounded bg-success/15 px-1.5 py-0.5 text-[11px] font-semibold text-success">-{off}%</span>
        </>
      )}
    </div>
  );
}
