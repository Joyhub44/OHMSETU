"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Scale, Search } from "lucide-react";
import { COMPONENTS, searchComponents } from "@/data/components";
import { CATEGORIES, type CategoryKey } from "@/data/types";
import { SchematicSymbol } from "@/components/visuals/Symbol";
import { Badge } from "@/components/ui/primitives";
import { useApp } from "@/lib/app-state";

export function ComponentBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const { progress, toggleSavedComponent } = useApp();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState<CategoryKey | "all" | "saved">((params.get("category") as CategoryKey) ?? "all");
  const [level, setLevel] = useState<string>("all");
  const [compare, setCompare] = useState<string[]>([]);

  const list = useMemo(() => {
    let l = searchComponents(q);
    if (cat === "saved") l = l.filter((c) => progress.savedComponents.includes(c.slug));
    else if (cat !== "all") l = l.filter((c) => c.category === cat);
    if (level !== "all") l = l.filter((c) => c.level === level);
    return l;
  }, [q, cat, level, progress.savedComponents]);

  const toggleCompare = (slug: string) =>
    setCompare((c) => (c.includes(slug) ? c.filter((x) => x !== slug) : c.length >= 3 ? [...c.slice(1), slug] : [...c, slug]));

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-navy-900 px-3">
          <Search className="h-4 w-4 text-muted" aria-hidden />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, part number or use (e.g. 'temperature', '555', 'switch')"
            aria-label="Search components"
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </label>
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter by level" className="rounded-xl border border-line bg-navy-900 px-3 py-2.5 text-sm">
          <option value="all">All levels</option>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Categories">
        {(["all", ...Object.keys(CATEGORIES), "saved"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={cat === k}
            onClick={() => setCat(k as CategoryKey | "all" | "saved")}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${cat === k ? "border-cyan-ohm bg-cyan-ohm/15 text-cyan-ohm" : "border-line text-muted hover:text-ink"}`}
          >
            {k === "all" ? `All (${COMPONENTS.length})` : k === "saved" ? `Saved (${progress.savedComponents.length})` : CATEGORIES[k as CategoryKey].label}
          </button>
        ))}
      </div>

      {compare.length > 0 && (
        <div className="sticky top-20 z-30 mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-cyan-ohm/40 bg-navy-900/95 p-3 backdrop-blur">
          <Scale className="h-4 w-4 text-cyan-ohm" aria-hidden />
          <span className="text-sm">Compare: {compare.map((s) => COMPONENTS.find((c) => c.slug === s)?.name.split(" (")[0]).join(" vs ")}</span>
          <button
            disabled={compare.length < 2}
            onClick={() => router.push(`/components/compare?items=${compare.join(",")}`)}
            className="ml-auto rounded-lg bg-cyan-ohm px-3 py-1.5 text-sm font-semibold text-on-accent disabled:opacity-40"
          >
            Compare {compare.length}
          </button>
          <button onClick={() => setCompare([])} className="text-sm text-muted hover:text-ink">
            Clear
          </button>
        </div>
      )}

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {list.length} component{list.length === 1 ? "" : "s"}
      </p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => {
          const saved = progress.savedComponents.includes(c.slug);
          return (
            <li key={c.slug} className="card card-hover relative flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <SchematicSymbol kind={c.symbol} className="h-12 w-24 text-cyan-ohm" />
                <div className="flex gap-1">
                  <button
                    onClick={() => toggleCompare(c.slug)}
                    aria-pressed={compare.includes(c.slug)}
                    aria-label={`Add ${c.name} to comparison`}
                    className={`relative z-10 rounded-lg p-1.5 ${compare.includes(c.slug) ? "text-cyan-ohm" : "text-muted hover:text-ink"}`}
                  >
                    <Scale className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => toggleSavedComponent(c.slug)}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove ${c.name} from saved` : `Save ${c.name}`}
                    className={`relative z-10 rounded-lg p-1.5 ${saved ? "text-emerald-ohm" : "text-muted hover:text-ink"}`}
                  >
                    {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-lg font-semibold text-heading">
                <Link href={`/components/${c.slug}`} className="after:absolute after:inset-0">
                  {c.name}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-cyan-bright">{c.tagline}</p>
              <p className="mt-2 line-clamp-3 text-sm text-muted">{c.summary}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Badge tone="muted">{CATEGORIES[c.category].label}</Badge>
                <Badge tone={c.level === "Beginner" ? "emerald" : "cyan"}>{c.level}</Badge>
              </div>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && (
        <p className="mt-8 rounded-xl border border-line p-6 text-center text-muted">
          No components match. Try a broader term, or check the <Link href="/knowledge#glossary" className="text-cyan-ohm">glossary</Link>.
        </p>
      )}
    </div>
  );
}
