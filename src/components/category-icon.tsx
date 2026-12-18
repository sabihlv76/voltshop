import { Cable, Gamepad2, Headphones, Laptop, Smartphone, Tablet, Tv, Watch, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  phones: Smartphone,
  laptops: Laptop,
  tablets: Tablet,
  audio: Headphones,
  watches: Watch,
  gaming: Gamepad2,
  tv: Tv,
  accessories: Cable,
};

/** Line icon for a product category (falls back to a cable for new categories). */
export function CategoryIcon({ slug, className = "size-5" }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Cable;
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}
