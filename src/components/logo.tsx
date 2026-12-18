import { useId } from "react";

// The VoltShop mark: a "V" whose right arm ends in a lightning bolt.
// Keep the paths in sync with scripts/generate-assets.mjs (app icons).
const MARK_V = "M11.5 13H23l8 22 8-22h12.5L41 40.5h6.5L28.5 58l4-12.5H25z";
const MARK_SPARK = "M41 40.5h6.5L28.5 58l4-12.5H25l2.3-5z";

export function LogoMark({ className = "size-9" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3366FF" />
          <stop offset="1" stopColor="#1433C7" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${id})`} />
      <path d={MARK_V} fill="#fff" />
      <path d={MARK_SPARK} fill="#B8F34A" />
    </svg>
  );
}

/** Mark + "VoltShop" wordmark. `tone="light"` for use on dark backgrounds. */
export function Wordmark({ name, tone = "auto", className = "" }: { name: string; tone?: "auto" | "light"; className?: string }) {
  // "VoltShop" → "Volt" + "Shop" in the accent colour; other names are shown as they are.
  const split = name.match(/^(Volt)(.+)$/);
  return (
    <span className={`flex items-center gap-2.5 font-display text-[1.35rem] font-bold tracking-[-0.03em] ${className}`}>
      <LogoMark className="size-9 shrink-0" />
      <span className={tone === "light" ? "text-white" : "text-text"}>
        {split ? (
          <>
            {split[1]}
            <span className={tone === "light" ? "text-[#8fb0ff]" : "text-accent"}>{split[2]}</span>
          </>
        ) : (
          name
        )}
      </span>
    </span>
  );
}
