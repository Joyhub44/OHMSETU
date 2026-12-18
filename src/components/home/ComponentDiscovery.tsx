"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { getComponent } from "@/data/components";
import { CATEGORIES } from "@/data/types";
import { SchematicSymbol } from "@/components/visuals/Symbol";

const PICKS = ["resistor", "ceramic-capacitor", "led-red-5mm", "bjt-bc547", "ne555", "lm7805", "esp32-wroom-32e", "relay-5v"];

/** Tap a part on the board to discover what it does. */
export function ComponentDiscovery() {
  const parts = PICKS.map((s) => getComponent(s)).filter((c) => c !== undefined);
  const [sel, setSel] = useState(parts[0].slug);
  const c = parts.find((p) => p.slug === sel)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="listbox" aria-label="Components">
        {parts.map((p) => (
          <button
            key={p.slug}
            type="button"
            role="option"
            aria-selected={sel === p.slug}
            onClick={() => setSel(p.slug)}
            onMouseEnter={() => setSel(p.slug)}
            className={`card flex flex-col items-center gap-2 p-4 text-center transition-all ${sel === p.slug ? "border-cyan-ohm shadow-[0_0_30px_-10px_#22d3ee]" : "hover:border-cyan-ohm/40"}`}
          >
            <SchematicSymbol kind={p.symbol} className="h-12 w-full text-cyan-ohm" title={p.name} />
            <span className="text-xs font-medium text-ink">{p.name}</span>
          </button>
        ))}
      </div>
      <div className="card p-6" aria-live="polite">
        <p className="text-xs uppercase tracking-widest text-cyan-ohm">{CATEGORIES[c.category].label}</p>
        <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-heading">{c.name}</h3>
        <p className="mt-2 text-ink">{c.tagline}</p>
        <p className="mt-3 text-sm text-muted">{c.summary}</p>
        <p className="mt-4 text-xs uppercase tracking-widest text-muted">Used in</p>
        <ul className="mt-1 list-disc pl-5 text-sm text-muted">
          {c.applications.slice(0, 3).map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <Link href={`/components/${c.slug}`} className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan-ohm hover:text-cyan-bright">
          Open the full profile and lab <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
