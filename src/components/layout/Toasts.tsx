"use client";

import { useEffect } from "react";
import { Award, X } from "lucide-react";
import { useApp } from "@/lib/app-state";

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  useEffect(() => {
    if (!toasts.length) return;
    const t = setTimeout(() => dismissToast(toasts[0].id), 5000);
    return () => clearTimeout(t);
  }, [toasts, dismissToast]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto card flex items-start gap-3 border-emerald-ohm/50 p-4 shadow-lg">
          <Award className="mt-0.5 h-5 w-5 shrink-0 text-emerald-ohm" aria-hidden />
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            <p className="text-xs text-muted">{t.body}</p>
          </div>
          <button onClick={() => dismissToast(t.id)} aria-label="Dismiss" className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
