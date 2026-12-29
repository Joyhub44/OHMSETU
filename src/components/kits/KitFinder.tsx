"use client";

import Link from "next/link";
import { useState } from "react";
import { getKit } from "@/data/kits";

const LEVELS = [
  { kit: "beginner", label: "I have never built a circuit" },
  { kit: "intermediate", label: "I can wire an LED, a sensor and an Arduino" },
  { kit: "advanced", label: "I use op-amps, regulators and an ESP32" },
  { kit: "professional", label: "I design my own boards and converters" },
];

/** One question that points a visitor to the right kit. */
export function KitFinder() {
  const [slug, setSlug] = useState(LEVELS[0].kit);
  const kit = getKit(slug)!;
  return (
    <div className="card grid gap-6 p-5 sm:p-7 lg:grid-cols-2 lg:gap-12">
      <fieldset>
        <legend className="font-display text-2xl font-semibold text-heading">Which kit is right for you?</legend>
        <div className="mt-4 grid gap-1">
          {LEVELS.map((l) => (
            <label key={l.kit} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-navy-800 has-checked:bg-navy-800">
              <input type="radio" name="kit-level" value={l.kit} checked={slug === l.kit} onChange={() => setSlug(l.kit)} className="h-4 w-4 accent-[var(--color-cyan-ohm)]" />
              {l.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="lg:border-l lg:border-line lg:pl-12">
        <p className="text-sm text-muted">Start with</p>
        <p className="font-display text-3xl font-semibold text-heading">{kit.name}</p>
        <p className="mt-1 text-ink">{kit.tagline}</p>
        <p className="mt-3 text-sm font-medium text-heading">You will also need</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted">
          {kit.alsoNeeded.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <Link href={`/kits/${kit.slug}`} className="link mt-4 inline-block">
          See what is inside
        </Link>
      </div>
    </div>
  );
}
