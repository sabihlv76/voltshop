"use client";

import { Share2 } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { toast } from "./toast";

export function ShareButton({ title }: { title: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={async () => {
        const url = window.location.href;
        if (navigator.share) {
          await navigator.share({ title, url }).catch(() => {});
        } else {
          await navigator.clipboard.writeText(url);
          toast(t.product.linkCopied);
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted hover:text-text"
    >
      <Share2 className="size-3.5" /> {t.product.share}
    </button>
  );
}
