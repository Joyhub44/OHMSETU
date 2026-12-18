"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Gauge, XCircle } from "lucide-react";
import { mulberry32 } from "@/lib/games/rng";
import { DIFFICULTY_MULT } from "@/lib/games/catalog";
import { PROBES_BY_DIFFICULTY, ROUNDS, makeRescueRound, readPoint, rescuePoints, simulateFault, symptom, type RescueRound, DMM_INPUT_RESISTANCE } from "@/lib/games/fault";
import { formatSI } from "@/lib/format";
import { Button, ModeBadge } from "@/components/ui/primitives";
import { RescueSchematic } from "./RescueSchematic";
import type { GameProps } from "./GameShell";

export function CircuitRescue({ seed, difficulty, onFinish }: GameProps) {
  const rounds = useMemo(() => {
    const rng = mulberry32(seed);
    const out: RescueRound[] = [];
    for (let i = 0; i < ROUNDS; i++) out.push(makeRescueRound(rng, difficulty, out[i - 1]?.scenario.id));
    return out;
  }, [seed, difficulty]);

  const [idx, setIdx] = useState(0);
  const [probed, setProbed] = useState<string[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [total, setTotal] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const round = rounds[idx];
  const { scenario, fault } = round;
  const res = useMemo(() => simulateFault(scenario, fault), [scenario, fault]);
  const readings = useMemo(() => Object.fromEntries(scenario.testPoints.map((tp) => [tp.id, readPoint(scenario, fault, tp)])), [scenario, fault]);
  const healthy = useMemo(() => Object.fromEntries(scenario.testPoints.map((tp) => [tp.id, readPoint(scenario, null, tp)])), [scenario]);
  const maxProbes = PROBES_BY_DIFFICULTY[difficulty];
  const correct = submitted && choice === fault.id;
  const show = (r: { value: number; unit: string }) => formatSI(r.value, r.unit, 3);

  const submit = () => {
    if (!choice) return;
    setSubmitted(true);
    if (choice === fault.id) {
      setTotal((t) => t + rescuePoints(probed.length));
      setCorrectCount((c) => c + 1);
    }
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      const finalScore = total * DIFFICULTY_MULT[difficulty];
      onFinish(finalScore, `${correctCount} of ${rounds.length} faults found.`);
      return;
    }
    setIdx(idx + 1);
    setProbed([]);
    setChoice(null);
    setSubmitted(false);
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-widest text-muted">
          Round {idx + 1} / {rounds.length} · Score {Math.round(total * DIFFICULTY_MULT[difficulty])}
        </p>
        <ModeBadge mode="simulated" />
      </div>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-heading">{scenario.title}</h2>
      <p className="mt-1 text-sm text-muted">{scenario.brief}</p>
      <p className="mt-3 rounded-lg border border-warn/30 bg-warn/10 px-3 py-2 text-sm text-warn">Symptom: {symptom(scenario, res)}</p>

      <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-navy-950/60 p-3">
          <RescueSchematic id={scenario.id} />
        </div>
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <Gauge className="h-4 w-4 text-cyan-ohm" /> Multimeter · probes left: {maxProbes - probed.length}
          </p>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-1 font-normal">Test point</th>
                <th className="py-1 font-normal">Reading</th>
                {difficulty === "easy" && <th className="py-1 font-normal">Healthy board</th>}
              </tr>
            </thead>
            <tbody>
              {scenario.testPoints.map((tp) => {
                const open = probed.includes(tp.id) || submitted;
                return (
                  <tr key={tp.id} className="border-t border-line/60">
                    <td className="py-2 text-ink">{tp.label}</td>
                    <td className="py-2 font-mono">
                      {open ? (
                        <span className="text-cyan-ohm">{show(readings[tp.id])}</span>
                      ) : (
                        <button
                          type="button"
                          disabled={probed.length >= maxProbes}
                          onClick={() => setProbed((p) => [...p, tp.id])}
                          className="rounded-md border border-line px-2 py-0.5 text-xs text-muted hover:border-cyan-ohm hover:text-cyan-ohm disabled:opacity-40"
                        >
                          Probe
                        </button>
                      )}
                    </td>
                    {difficulty === "easy" && <td className="py-2 font-mono text-muted">{show(healthy[tp.id])}</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-muted">
            Voltages are measured to ground with a {formatSI(DMM_INPUT_RESISTANCE, "Ω", 2)} meter input, just like a handheld DMM. Each probe costs 40 points.
          </p>
        </div>
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-ink">What is the fault?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {round.options.map((f) => {
            const state = submitted ? (f.id === fault.id ? "border-emerald-ohm bg-emerald-ohm/10" : f.id === choice ? "border-danger bg-danger/10" : "border-line opacity-60") : choice === f.id ? "border-cyan-ohm bg-cyan-ohm/10" : "border-line hover:border-cyan-ohm/50";
            return (
              <label key={f.id} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm ${state}`}>
                <input type="radio" name="fault" className="mt-1" disabled={submitted} checked={choice === f.id} onChange={() => setChoice(f.id)} />
                <span className="text-ink">{f.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {submitted && (
        <div className={`mt-4 flex gap-3 rounded-lg border p-3 text-sm ${correct ? "border-emerald-ohm/40 bg-emerald-ohm/10" : "border-danger/40 bg-danger/10"}`} role="status">
          {correct ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-ohm" /> : <XCircle className="h-5 w-5 shrink-0 text-danger" />}
          <div>
            <p className="font-semibold text-heading">{correct ? `Correct! +${Math.round(rescuePoints(probed.length) * DIFFICULTY_MULT[difficulty])}` : `Not quite. It was: ${fault.label}`}</p>
            <p className="mt-1 text-muted">{fault.explanation}</p>
          </div>
        </div>
      )}

      <div className="mt-5 flex gap-3">
        {!submitted ? (
          <Button onClick={submit} disabled={!choice}>
            Submit diagnosis
          </Button>
        ) : (
          <Button onClick={next}>{idx + 1 >= rounds.length ? "See results" : "Next circuit"}</Button>
        )}
      </div>
    </div>
  );
}
