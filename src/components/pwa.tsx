"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { useStore } from "@/lib/client-store";
import { useIsClient, useNow } from "@/lib/use-client";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/config";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** Registers the service worker (production builds only, so dev isn't cached). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

const DISMISS_KEY = "volt-install-dismissed";

/**
 * Asks shoppers to install the app once they've shown interest
 * (viewed 2+ products), instead of nagging on the first visit.
 */
export function InstallPrompt({ storeName }: { storeName: string }) {
  const viewed = useStore((s) => s.viewed);
  const isClient = useIsClient();
  const now = useNow();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [closed, setClosed] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setClosed(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!isClient || now === null || closed || viewed < 2) return null;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const recentlyDismissed = now - Number(localStorage.getItem(DISMISS_KEY) || 0) < 7 * 86400_000;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (standalone || recentlyDismissed || (!deferred && !isIOS)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setClosed(true);
  };

  return (
    <div className="fixed inset-x-3 top-[calc(108px+env(safe-area-inset-top))] z-[55] mx-auto max-w-md md:top-auto md:bottom-6 rounded-2xl border border-border bg-surface-2 p-4 shadow-2xl shadow-black/40 md:bottom-6">
      <button aria-label={t.pwa.close} onClick={dismiss} className="absolute right-3 top-3 text-muted hover:text-text">
        <X className="size-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="size-12 rounded-xl" />
        <div className="text-sm">
          <p className="font-display font-semibold">{fmt(t.pwa.getApp, { store: storeName })}</p>
          {isIOS && !deferred ? (
            <p className="mt-1 text-muted">
              {t.pwa.iosStep1} <Share className="inline size-4 align-text-bottom" /> <b>{t.pwa.iosShare}</b>{t.pwa.iosStep2} <b>{t.pwa.iosAdd}</b>.
            </p>
          ) : (
            <p className="mt-1 text-muted">{t.pwa.benefits}</p>
          )}
        </div>
      </div>
      {deferred && (
        <button
          onClick={async () => {
            await deferred.prompt();
            await deferred.userChoice;
            setDeferred(null);
            setClosed(true);
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          <Download className="size-4" /> {t.pwa.install}
        </button>
      )}
    </div>
  );
}
