"use client";

import { useState } from "react";
import { UpdateCard } from "@/components/updates/UpdateCard";
import { UPDATES, UPDATE_CATEGORIES, UPDATE_STATUS, type UpdateCategory } from "@/data/updates";

const CATS = Object.keys(UPDATE_CATEGORIES) as UpdateCategory[];

export function UpdatesBrowser() {
  const [cat, setCat] = useState<UpdateCategory | "all">("all");
  const [upcoming, setUpcoming] = useState(false);

  const pool = upcoming ? UPDATES.filter((u) => UPDATE_STATUS[u.status].upcoming) : UPDATES;
  const list = cat === "all" ? pool : pool.filter((u) => u.category === cat);
  const count = (k: UpdateCategory | "all") => (k === "all" ? pool.length : pool.filter((u) => u.category === k).length);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter updates">
        {(["all", ...CATS] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={cat === k}
            onClick={() => setCat(k)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${cat === k ? "border-cyan-ohm bg-cyan-ohm/15 text-cyan-ohm" : "border-line text-muted hover:text-ink"}`}
          >
            {k === "all" ? "All" : UPDATE_CATEGORIES[k]} ({count(k)})
          </button>
        ))}
        <label className="flex cursor-pointer items-center gap-2 px-2 py-1.5 text-sm text-ink">
          <input type="checkbox" checked={upcoming} onChange={(e) => setUpcoming(e.target.checked)} className="h-4 w-4 accent-[var(--color-cyan-ohm)]" />
          Upcoming only
        </label>
      </div>
      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {list.length} update{list.length === 1 ? "" : "s"}, newest first
      </p>
      <ul className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((u) => (
          <UpdateCard key={u.id} update={u} />
        ))}
      </ul>
    </div>
  );
}
