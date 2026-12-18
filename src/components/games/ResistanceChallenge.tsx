"use client";

import { useMemo, useState } from "react";
import { mulberry32 } from "@/lib/games/rng";
import { DIFFICULTY_MULT } from "@/lib/games/catalog";
import { TOPOLOGIES, equivalent, makeResistancePuzzle, scoreAttempt, type TopologyKey } from "@/lib/games/resistance";
import { formatOhms } from "@/lib/format";
import { Button, ModeBadge } from "@/components/ui/primitives";
import type { GameProps } from "./GameShell";

const ROUNDS = 5;

export function ResistanceChallenge({ seed, difficulty, onFinish }: GameProps) {
  const puzzles = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: ROUNDS }, () => makeResistancePuzzle(rng, difficulty));
  }, [seed, difficulty]);
  const [idx, setIdx] = useState(0);
  const [topo, setTopo] = useState<TopologyKey>("series2");
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null]);
  const [result, setResult] = useState<{ errorPct: number; points: number; actual: number } | null>(null);
  const [total, setTotal] = useState(0);
  const [hits, setHits] = useState(0);

  const p = puzzles[idx];
  const n = TOPOLOGIES[topo].slots;
  const chosen = slots.slice(0, n);
  const complete = chosen.every((s) => s !== null);
  const actual = complete ? equivalent(topo, chosen.map((i) => p.tray[i as number])) : null;

  const setSlot = (k: number, v: string) => setSlots((s) => s.map((x, i) => (i === k ? (v === "" ? null : Number(v)) : x)));

  const submit = () => {
    if (actual === null) return;
    const r = scoreAttempt(p.target, actual);
    setResult({ ...r, actual });
    setTotal((t) => t + r.points);
    if (r.errorPct <= 1) setHits((h) => h + 1);
  };

  const next = () => {
    if (idx + 1 >= ROUNDS) {
      onFinish(total * DIFFICULTY_MULT[difficulty], `${hits} of ${ROUNDS} targets hit within 1%.`);
      return;
    }
    setIdx(idx + 1);
    setSlots([null, null, null]);
    setResult(null);
  };

  const sol = p.solution;

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-widest text-muted">
          Round {idx + 1} / {ROUNDS} · Score {Math.round(total * DIFFICULTY_MULT[difficulty])}
        </p>
        <ModeBadge mode="calculated" />
      </div>
      <p className="mt-4 text-sm text-muted">Target resistance</p>
      <p className="font-[family-name:var(--font-display)] text-4xl font-bold text-heading">{formatOhms(p.target)}</p>

      <p className="mt-5 text-sm font-medium text-ink">Your tray (standard E12 parts)</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {p.tray.map((v, i) => {
          const used = chosen.includes(i);
          return (
            <span key={i} className={`rounded-lg border px-3 py-1.5 font-mono text-sm ${used ? "border-cyan-ohm bg-cyan-ohm/15 text-cyan-ohm" : "border-line text-ink"}`}>
              #{i + 1} · {formatOhms(v)}
            </span>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          <span className="text-muted">Network</span>
          <select
            value={topo}
            disabled={!!result}
            onChange={(e) => setTopo(e.target.value as TopologyKey)}
            className="mt-1 w-full rounded-lg border border-line bg-navy-900 px-3 py-2 text-ink"
          >
            {(Object.keys(TOPOLOGIES) as TopologyKey[]).map((k) => (
              <option key={k} value={k}>
                {TOPOLOGIES[k].label}
              </option>
            ))}
          </select>
          <span className="mt-1 block font-mono text-xs text-muted">{TOPOLOGIES[topo].formula}</span>
        </label>
        <div className="grid gap-2">
          {Array.from({ length: n }, (_, k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <span className="w-4 font-mono text-cyan-ohm">{"abc"[k]}</span>
              <select
                value={slots[k] ?? ""}
                disabled={!!result}
                onChange={(e) => setSlot(k, e.target.value)}
                className="w-full rounded-lg border border-line bg-navy-900 px-3 py-1.5 text-ink"
                aria-label={`Resistor for position ${"abc"[k]}`}
              >
                <option value="">Choose…</option>
                {p.tray.map((v, i) => (
                  <option key={i} value={i} disabled={chosen.includes(i) && slots[k] !== i}>
                    #{i + 1} · {formatOhms(v)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-line bg-navy-950/60 p-3 text-sm">
        Equivalent resistance: <span className="font-mono text-cyan-ohm">{actual === null ? "—" : formatOhms(actual)}</span>
        {actual !== null && <span className="ml-2 text-muted">({(((actual - p.target) / p.target) * 100).toFixed(2)}% from target)</span>}
      </div>

      {result && (
        <div className={`mt-4 rounded-lg border p-3 text-sm ${result.errorPct <= 1 ? "border-emerald-ohm/40 bg-emerald-ohm/10" : "border-warn/40 bg-warn/10"}`} role="status">
          <p className="font-semibold text-heading">
            {result.errorPct <= 1 ? "Bullseye!" : `${result.errorPct.toFixed(1)}% off`} · +{Math.round(result.points * DIFFICULTY_MULT[difficulty])}
          </p>
          <p className="mt-1 text-muted">
            One exact answer: {TOPOLOGIES[sol.topology].label} with {sol.values.map(formatOhms).join(", ")} = {formatOhms(equivalent(sol.topology, sol.values))}.
          </p>
        </div>
      )}

      <div className="mt-5">
        {!result ? (
          <Button onClick={submit} disabled={actual === null}>
            Submit network
          </Button>
        ) : (
          <Button onClick={next}>{idx + 1 >= ROUNDS ? "See results" : "Next target"}</Button>
        )}
      </div>
    </div>
  );
}
