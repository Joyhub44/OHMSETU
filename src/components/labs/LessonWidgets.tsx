"use client";

import { useMemo, useState } from "react";
import { Readout, Slider } from "@/components/ui/primitives";
import { formatSI } from "@/lib/format";
import { solveCircuit, type SimElement } from "@/lib/sim/solver";
import { LabPanel } from "./shared";

export function OhmsLawWidget() {
  const [v, setV] = useState(9);
  const [r, setR] = useState(470);
  const i = v / r;
  const dots = Math.min(24, Math.max(2, Math.round(i * 600)));
  return (
    <LabPanel title="Push (voltage) vs opposition (resistance)" mode="calculated" note="Current follows I = V/R. The moving dots are illustrative: their speed is proportional to the calculated current.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="ol-v" label="Battery voltage" value={v} min={0} max={24} step={0.5} onChange={setV} format={(x) => `${x} V`} />
        <Slider id="ol-r" label="Resistance" value={r} min={47} max={4700} step={1} onChange={setR} format={(x) => formatSI(x, "Ω")} />
      </div>
      <svg viewBox="0 0 360 160" className="mt-4 w-full" aria-hidden>
        <rect x="30" y="30" width="300" height="100" rx="10" fill="none" stroke="var(--color-line)" strokeWidth="6" />
        <rect x="16" y="60" width="28" height="40" rx="4" fill="#22d3ee" />
        <text x="30" y="55" textAnchor="middle" fontSize="11" fill="var(--color-ink)">{v} V</text>
        <rect x="150" y="18" width="60" height="24" rx="4" fill="#d8c29a" />
        <text x="180" y="35" textAnchor="middle" fontSize="11" fill="#0b1634">{formatSI(r, "Ω")}</text>
        {Array.from({ length: dots }, (_, k) => (
          <circle key={k} r="4" fill="#5eead4">
            {v > 0 && (
              <animateMotion dur={`${Math.max(0.6, 6 - i * 200)}s`} repeatCount="indefinite" begin={`${(k / dots) * 4}s`} path="M30 30 H330 V130 H30 Z" />
            )}
          </circle>
        ))}
      </svg>
      <div className="mt-2 grid grid-cols-3 gap-3">
        <Readout label="Current" value={formatSI(i, "A")} tone="emerald" />
        <Readout label="Power" value={formatSI(v * i, "W")} />
        <Readout label="Charge per minute" value={formatSI(i * 60, "C")} tone="cyan" />
      </div>
    </LabPanel>
  );
}

export function SeriesParallelWidget() {
  const [r1, setR1] = useState(100);
  const [r2, setR2] = useState(220);
  const [r3, setR3] = useState(330);
  const [mode, setMode] = useState<"series" | "parallel">("series");
  const vs = 9;
  const res = useMemo(() => {
    const els: SimElement[] = [{ kind: "V", id: "V1", p: "a", n: "0", V: vs }];
    if (mode === "series") {
      els.push({ kind: "R", id: "R1", a: "a", b: "n1", R: r1 }, { kind: "R", id: "R2", a: "n1", b: "n2", R: r2 }, { kind: "R", id: "R3", a: "n2", b: "0", R: r3 });
    } else {
      els.push({ kind: "R", id: "R1", a: "a", b: "0", R: r1 }, { kind: "R", id: "R2", a: "a", b: "0", R: r2 }, { kind: "R", id: "R3", a: "a", b: "0", R: r3 });
    }
    return solveCircuit(els);
  }, [r1, r2, r3, mode]);
  const total = res.ok ? res.elements.V1.current : 0;
  const req = vs / total;
  return (
    <LabPanel title="Three resistors on a 9 V supply" mode="simulated" note="Solved with the same circuit solver as the Virtual Lab. Check KVL (series voltages sum to 9 V) and KCL (branch currents sum to the total).">
      <div className="mb-4 flex gap-2">
        {(["series", "parallel"] as const).map((m) => (
          <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-lg border px-3 py-1.5 text-sm capitalize ${mode === m ? "border-cyan-ohm bg-cyan-ohm/15 text-cyan-ohm" : "border-line text-muted"}`}>
            {m}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="sp-1" label="R1" value={r1} min={10} max={2200} step={10} onChange={setR1} format={(x) => formatSI(x, "Ω")} />
        <Slider id="sp-2" label="R2" value={r2} min={10} max={2200} step={10} onChange={setR2} format={(x) => formatSI(x, "Ω")} />
        <Slider id="sp-3" label="R3" value={r3} min={10} max={2200} step={10} onChange={setR3} format={(x) => formatSI(x, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Readout label="Equivalent resistance" value={formatSI(req, "Ω")} tone="cyan" />
        <Readout label="Total current" value={formatSI(total, "A")} tone="emerald" />
      </div>
      <table className="mt-4 w-full text-sm">
        <thead><tr className="text-left text-xs uppercase tracking-wider text-muted"><th className="py-1">Resistor</th><th>Voltage</th><th>Current</th><th>Power</th></tr></thead>
        <tbody className="font-mono">
          {["R1", "R2", "R3"].map((id) => {
            const e = res.elements[id];
            return (
              <tr key={id} className="border-t border-line/60">
                <td className="py-1.5 text-ink">{id}</td>
                <td className="text-cyan-bright">{e ? formatSI(e.voltage, "V") : "—"}</td>
                <td className="text-emerald-ohm">{e ? formatSI(e.current, "A") : "—"}</td>
                <td>{e ? formatSI(e.power, "W") : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </LabPanel>
  );
}
