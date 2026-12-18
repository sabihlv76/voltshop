"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";

const listeners = new Set<() => void>();
function getTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getTheme,
    () => "light",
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
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#ffffff" : "#0b0f19");
        listeners.forEach((l) => l());
      }}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-text"
    >
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

/** Inline script that applies the saved theme before first paint (no flash). */
export const themeScript = `try{if(localStorage.getItem("volt-theme")==="dark"){document.documentElement.dataset.theme="dark";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#0b0f19")}}catch(e){}`;
