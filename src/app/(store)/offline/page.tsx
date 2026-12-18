import { WifiOff } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "You're offline" };

export default function OfflinePage() {
  return (
    <div className="mx-auto grid max-w-md place-items-center gap-4 px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-surface-2">
        <WifiOff className="size-7 text-muted" />
      </span>
      <h1 className="font-display text-2xl font-bold">You&apos;re offline</h1>
      <p className="text-muted">
        Check your data or Wi-Fi. Pages you visited before still work, and your cart and wishlist are saved on this phone.
      </p>
      <Link href="/" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white">
        Try again
      </Link>
    </div>
  );
}
