"use client";

import type { ReactNode } from "react";
import { ModeBadge } from "@/components/ui/primitives";

export function LabPanel({
  title,
  mode,
  children,
  note,
}: {
  title: string;
  mode: "simulated" | "calculated" | "illustrative";
  children: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold text-heading">{title}</h3>
        <ModeBadge mode={mode} />
      </div>
      <div className="mt-4">{children}</div>
      {note && <p className="mt-3 text-xs text-muted">{note}</p>}
    </div>
  );
}

export function Warning({ children, tone = "warn" }: { children: ReactNode; tone?: "warn" | "danger" | "ok" }) {
  const cls = {
    warn: "border-warn/40 bg-warn/10 text-warn",
    danger: "border-danger/40 bg-danger/10 text-danger",
    ok: "border-emerald-ohm/40 bg-emerald-ohm/10 text-emerald-ohm",
  }[tone];
  return <p className={`rounded-lg border px-3 py-2 text-sm ${cls}`}>{children}</p>;
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <label htmlFor={id} className="block text-sm">
      <span className="text-muted">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="mt-1 w-full rounded-lg border border-line bg-navy-900 px-3 py-2 text-ink"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Logarithmic slider helper: maps 0..1000 to min..max on a log scale */
export const logScale = (min: number, max: number) => ({
  toValue: (pos: number) => Number((min * Math.pow(max / min, pos / 1000)).toPrecision(3)),
  toPos: (value: number) => Math.round((1000 * Math.log(value / min)) / Math.log(max / min)),
});
