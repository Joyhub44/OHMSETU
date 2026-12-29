"use client";

import Link from "next/link";
import { useState } from "react";
import { getComponent } from "@/data/components";
import { CATEGORIES } from "@/data/types";
import { SchematicSymbol } from "@/components/visuals/Symbol";
import { ButtonLink } from "@/components/ui/primitives";

const PICKS = ["resistor", "ceramic-capacitor", "led-red-5mm", "bjt-bc547", "ne555", "lm7805", "esp32-wroom-32e", "relay-5v"];

/** Choose a schematic symbol to see what the part does. */
export function ComponentDiscovery() {
  const parts = PICKS.map((s) => getComponent(s)).filter((c) => c !== undefined);
  const [sel, setSel] = useState(parts[0].slug);
  const c = parts.find((p) => p.slug === sel)!;
  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
      <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4" role="group" aria-label="Choose a component">
        {parts.map((p) => (
          <button
            key={p.slug}
            type="button"
            aria-pressed={sel === p.slug}
            onClick={() => setSel(p.slug)}
            className={`flex flex-col items-center gap-3 px-3 py-6 text-center transition-colors ${sel === p.slug ? "bg-slab text-[#ffffff]" : "bg-navy-900 text-ink hover:bg-navy-800"}`}
          >
            <SchematicSymbol kind={p.symbol} className="h-14 w-full" title={p.name} />
            <span className="text-sm">{p.name.split(" (")[0]}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h3 className="font-display text-3xl font-semibold leading-tight text-heading">{c.name}</h3>
        <p className="mt-1 text-lg text-ink">{c.tagline}</p>
        <p className="mt-3 text-muted">{c.summary}</p>
        <p className="mt-4 font-medium text-heading">Where you find it</p>
        <ul className="mt-1 list-disc pl-5 text-muted">
          {c.applications.slice(0, 3).map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={`/components/${c.slug}`} variant="secondary">
            Open the full profile
          </ButtonLink>
          <Link href={`/components?category=${c.category}`} className="link">
            More {CATEGORIES[c.category].label.replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase())}
          </Link>
        </div>
      </div>
    </div>
  );
}
