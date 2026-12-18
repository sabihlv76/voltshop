"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";

const listeners = new Set<() => void>();
function getTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getTheme,
    () => "dark",
  );
  const next = theme === "dark" ? "light" : "dark";
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={next === "light" ? t.nav.themeToLight : t.nav.themeToDark}
      onClick={() => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem("volt-theme", next);
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#f6f7f9" : "#0b0d12");
        listeners.forEach((l) => l());
      }}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-text"
    >
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

/** Inline script that applies the saved theme before first paint (no flash). */
export const themeScript = `try{var t=localStorage.getItem("volt-theme");if(t==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
