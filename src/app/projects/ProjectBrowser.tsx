"use client";

import Link from "next/link";
import { useState } from "react";
import { PROJECTS, projectCost, type Project } from "@/data/projects";
import { SchematicSymbol } from "@/components/visuals/Symbol";
import { getComponent } from "@/data/components";

const LEVELS = ["All", ...new Set(PROJECTS.map((p) => p.difficulty))] as Array<"All" | Project["difficulty"]>;

export function ProjectBrowser() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All");
  const [simOnly, setSimOnly] = useState(false);
  const list = PROJECTS.filter((p) => (level === "All" || p.difficulty === level) && (!simOnly || p.labPreset));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {LEVELS.map((l) => (
          <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className="filter-btn">
            {l === "All" ? "All levels" : l}
          </button>
        ))}
        <label className="flex min-h-10 cursor-pointer items-center gap-2 px-2 text-sm text-ink">
          <input type="checkbox" checked={simOnly} onChange={(e) => setSimOnly(e.target.checked)} className="h-4 w-4 accent-[var(--color-cyan-ohm)]" />
          Can be simulated first
        </label>
      </div>
      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {list.length} project{list.length === 1 ? "" : "s"}
        {list.length === 0 && ". Choose another level or clear the simulation filter."}
      </p>
      <ul className="mt-2 divide-y divide-line border-y border-line">
        {list.map((p) => {
          const [lo, hi] = projectCost(p);
          const parts = p.components.flatMap((s) => getComponent(s) ?? []);
          return (
            <li key={p.slug} data-project={p.slug} className="group relative grid gap-x-12 gap-y-4 py-7 lg:grid-cols-[1fr_20rem]">
              <div>
                <h2 className="font-display text-2xl font-semibold leading-tight text-heading sm:text-3xl">
                  <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline">{p.title}</Link>
                </h2>
                <p className="mt-2 max-w-2xl text-muted">{p.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink">
                  {parts.slice(0, 4).map((c) => (
                    <li key={c.slug} className="flex items-center gap-2">
                      <SchematicSymbol kind={c.symbol} className="h-6 w-12 text-cyan-ohm" />
                      {c.name.split(" (")[0]}
                    </li>
                  ))}
                  {parts.length > 4 && <li className="text-muted">and {parts.length - 4} more</li>}
                </ul>
              </div>
              <dl className="grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-1 text-sm">
                <dt className="text-muted">Level</dt>
                <dd className="text-ink">{p.difficulty}</dd>
                <dt className="text-muted">Time</dt>
                <dd className="text-ink">{p.duration}</dd>
                <dt className="text-muted">Parts</dt>
                <dd className="text-ink">about ₹{lo} to ₹{hi}</dd>
                <dt className="text-muted">Simulation</dt>
                <dd className="text-ink">{p.labPreset ? "Ready in the Virtual Lab" : "Not available yet"}</dd>
              </dl>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
