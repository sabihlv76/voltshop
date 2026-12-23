"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { useIsClient } from "@/lib/use-client";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/** "Install app" in the admin sidebar. Hidden once the admin app is installed and opened. */
export function AdminInstallButton() {
  const isClient = useIsClient();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!isClient || installed) return null;
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (standalone || (!deferred && !isIOS)) return null;

  const install = async () => {
    if (!deferred) return setIosHelp(true);
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === "accepted") setInstalled(true);
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={install}
        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-accent hover:bg-surface-2"
      >
        <Download className="size-4" /> Install app
      </button>
      {iosHelp && (
        <div className="fixed inset-x-3 bottom-4 z-50 mx-auto max-w-sm rounded-2xl border border-border bg-surface p-4 text-sm shadow-2xl md:absolute md:inset-x-auto md:bottom-full md:left-0 md:mb-2 md:w-64">
          <button aria-label="Close" onClick={() => setIosHelp(false)} className="absolute right-3 top-3 text-muted hover:text-text">
            <X className="size-4" />
          </button>
          <p className="pr-6 font-semibold">Install the admin app</p>
          <p className="mt-1 text-muted">
            In Safari, tap <Share className="inline size-4 align-text-bottom" /> <b>Share</b>, then <b>Add to Home Screen</b>.
          </p>
        </div>
      )}
    </div>
  );
}
