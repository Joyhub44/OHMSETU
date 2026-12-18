"use client";

import { useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useApp } from "@/lib/app-state";

export function ComponentActions({ slug, name }: { slug: string; name: string }) {
  const { ready, progress, toggleSavedComponent, markComponentViewed } = useApp();
  useEffect(() => {
    if (ready) markComponentViewed(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- record a view once per page load
  }, [ready, slug]);
  const saved = progress.savedComponents.includes(slug);
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button
        onClick={() => toggleSavedComponent(slug)}
        aria-pressed={saved}
        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${saved ? "border border-emerald-ohm/50 bg-emerald-ohm/10 text-emerald-ohm" : "bg-cyan-ohm text-on-accent hover:bg-cyan-bright"}`}
      >
        {saved ? <BookmarkCheck className="h-4 w-4" aria-hidden /> : <Bookmark className="h-4 w-4" aria-hidden />}
        {saved ? "Saved to your library" : `Save ${name.split(" (")[0]}`}
      </button>
      <a href="#lab" className="inline-flex items-center gap-2 rounded-xl border border-line bg-navy-900 px-4 py-2.5 text-sm font-semibold text-ink hover:border-cyan-ohm/50">
        Jump to the interactive lab
      </a>
    </div>
  );
}
