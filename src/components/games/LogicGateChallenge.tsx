"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mulberry32 } from "@/lib/games/rng";
import { DIFFICULTY_MULT } from "@/lib/games/catalog";
import { GATE_TYPES, LOGIC_LAYOUT, inputRows, makeLogicPuzzle, tablesMatch, truthTable, type Gate } from "@/lib/games/logic";
import { Button, ModeBadge } from "@/components/ui/primitives";
import type { GameProps } from "./GameShell";

const ROUNDS = 5;

export function LogicGateChallenge({ seed, difficulty, onFinish }: GameProps) {
  const layout = LOGIC_LAYOUT[difficulty];
  const puzzles = useMemo(() => {
    const rng = mulberry32(seed);
    return Array.from({ length: ROUNDS }, () => makeLogicPuzzle(rng, difficulty));
  }, [seed, difficulty]);
  const [idx, setIdx] = useState(0);
  const [gates, setGates] = useState<Gate[]>(() => Array(layout.slots).fill("AND"));
  const [checks, setChecks] = useState(0);
  const [status, setStatus] = useState<"playing" | "solved" | "skipped">("playing");
  const [total, setTotal] = useState(0);
  const [solved, setSolved] = useState(0);
  const startRef = useRef(0);

  useEffect(() => {
    startRef.current = Date.now();
  }, [idx]);

  const p = puzzles[idx];
  const rows = inputRows(layout.inputs.length);
  const mine = truthTable(difficulty, gates);
  const match = tablesMatch(mine, p.target);

  const check = () => {
    setChecks((c) => c + 1);
    if (match) {
      const secs = (Date.now() - startRef.current) / 1000;
      const pts = Math.max(60, Math.round(200 - checks * 25 - secs));
      setTotal((t) => t + pts);
      setSolved((s) => s + 1);
      setStatus("solved");
    }
  };

  const next = () => {
    if (idx + 1 >= ROUNDS) {
      onFinish(total * DIFFICULTY_MULT[difficulty], `${solved} of ${ROUNDS} truth tables reproduced.`);
      return;
    }
    setIdx(idx + 1);
    setGates(Array(layout.slots).fill("AND"));
    setChecks(0);
    setStatus("playing");
  };

  const bit = (v: boolean) => (v ? "1" : "0");

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-widest text-muted">
          Puzzle {idx + 1} / {ROUNDS} · Score {Math.round(total * DIFFICULTY_MULT[difficulty])}
        </p>
        <ModeBadge mode="calculated" />
      </div>
      <p className="mt-3 font-mono text-lg text-heading">{layout.expression}</p>

      <div className="mt-4 flex flex-wrap gap-4">
        {gates.map((g, k) => (
          <label key={k} className="text-sm">
            <span className="text-muted">G{k + 1}</span>
            <select
              value={g}
              disabled={status !== "playing"}
              onChange={(e) => setGates((gs) => gs.map((x, i) => (i === k ? (e.target.value as Gate) : x)))}
              className="ml-2 rounded-lg border border-line bg-navy-900 px-3 py-1.5 font-mono text-ink"
            >
              {GATE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="text-center font-mono text-sm">
          <thead>
            <tr className="text-xs text-muted">
              {layout.inputs.map((i) => (
                <th key={i} className="px-3 py-1 font-normal">
                  {i}
                </th>
              ))}
              <th className="px-3 py-1 font-normal text-saffron">Target Y</th>
              <th className="px-3 py-1 font-normal text-cyan-ohm">Your Y</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line/60">
                {r.map((v, j) => (
                  <td key={j} className="px-3 py-1 text-ink">
                    {bit(v)}
                  </td>
                ))}
                <td className="px-3 py-1 text-saffron">{bit(p.target[i])}</td>
                <td className={`px-3 py-1 ${mine[i] === p.target[i] ? "text-emerald-ohm" : "text-danger"}`}>{bit(mine[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {status === "solved" && <p className="mt-4 rounded-lg border border-emerald-ohm/40 bg-emerald-ohm/10 p-3 text-sm text-heading" role="status">Match! Your network reproduces the truth table.</p>}
      {status === "skipped" && (
        <p className="mt-4 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-heading" role="status">
          One solution: {p.hidden.map((g, i) => `G${i + 1} = ${g}`).join(", ")}.
        </p>
      )}
      {status === "playing" && checks > 0 && !match && <p className="mt-4 text-sm text-danger">Not yet: red rows differ from the target.</p>}

      <div className="mt-5 flex gap-3">
        {status === "playing" ? (
          <>
            <Button onClick={check}>Check</Button>
            <Button variant="secondary" onClick={() => setStatus("skipped")}>
              Reveal and skip
            </Button>
          </>
        ) : (
          <Button onClick={next}>{idx + 1 >= ROUNDS ? "See results" : "Next puzzle"}</Button>
        )}
      </div>
    </div>
  );
}
