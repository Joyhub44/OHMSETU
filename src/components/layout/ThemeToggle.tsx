"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, readTheme, subscribeTheme } from "@/lib/theme";

/** Light / dark switch. The choice is remembered on this device. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => applyTheme(next)}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-navy-900 text-amber-ohm transition-colors hover:border-cyan-ohm/50 ${className}`}
    >
      {theme === "dark" ? (
        <Moon className="h-[18px] w-[18px] text-violet-ohm transition-transform group-hover:-rotate-12" aria-hidden />
      ) : (
        <Sun className="h-[18px] w-[18px] text-amber-ohm transition-transform group-hover:rotate-45" aria-hidden />
      )}
    </button>
  );
}
