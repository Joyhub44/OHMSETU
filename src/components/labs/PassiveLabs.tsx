"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Plot } from "@/components/visuals/Plot";
import { Readout, Slider } from "@/components/ui/primitives";
import { formatSI } from "@/lib/format";
import { BAND_COLORS, DIGIT_COLORS, MULTIPLIER_COLORS, TOLERANCE_COLORS, decodeBands } from "@/lib/resistor";
import { LabPanel, Warning, logScale } from "./shared";

const Resistor3D = dynamic(() => import("@/components/visuals/Resistor3D"), {
  ssr: false,
  loading: () => <div className="flex h-64 items-center justify-center text-sm text-muted">Loading 3D model…</div>,
});

export function ResistorLab() {
  const [bands, setBands] = useState(["Red", "Red", "Brown", "Gold"]);
  const [cutaway, setCutaway] = useState(false);
  const [voltage, setVoltage] = useState(5);
  const { ohms, tolerance } = decodeBands(bands);
  const current = voltage / ohms;
  const power = voltage * current;
  const options = [DIGIT_COLORS, DIGIT_COLORS, MULTIPLIER_COLORS, TOLERANCE_COLORS];
  const labels = ["1st digit", "2nd digit", "Multiplier", "Tolerance"];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="3D resistor & colour-code calculator" mode="illustrative" note="The 3D model is illustrative. The resistance value is decoded exactly per IEC 60062.">
        <Resistor3D bands={bands} cutaway={cutaway} />
        <label className="mt-2 flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={cutaway} onChange={(e) => setCutaway(e.target.checked)} /> Show internal construction (ceramic core + carbon film spiral)
        </label>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {options.map((opts, i) => (
            <label key={labels[i]} className="text-xs text-muted">
              {labels[i]}
              <select
                value={bands[i]}
                onChange={(e) => setBands((b) => b.map((x, j) => (j === i ? e.target.value : x)))}
                className="mt-1 w-full rounded-lg border border-line bg-navy-900 px-2 py-1.5 text-sm text-ink"
              >
                {opts.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="mt-1 block h-2 rounded" style={{ background: BAND_COLORS.find((c) => c.name === bands[i])?.hex }} />
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Readout label="Resistance" value={formatSI(ohms, "Ω")} tone="cyan" />
          <Readout label="Tolerance range" value={`${formatSI(ohms * (1 - tolerance / 100), "Ω")} – ${formatSI(ohms * (1 + tolerance / 100), "Ω")}`} />
        </div>
      </LabPanel>

      <LabPanel title="Ohm's law: apply a voltage" mode="calculated" note="I = V/R and P = V²/R for an ideal resistor. Rated power assumes a ¼ W carbon film part.">
        <Slider id="res-v" label="Applied voltage" value={voltage} min={0} max={24} step={0.1} onChange={setVoltage} format={(v) => `${v.toFixed(1)} V`} />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Readout label="Current" value={formatSI(current, "A")} tone="emerald" />
          <Readout label="Power" value={formatSI(power, "W")} tone={power > 0.25 ? "danger" : power > 0.125 ? "warn" : "ink"} />
          <Readout label="Of ¼ W rating" value={`${Math.round((power / 0.25) * 100)}%`} />
        </div>
        <div className="mt-4">
          {power > 0.25 ? (
            <Warning tone="danger">Over the 0.25 W rating: this resistor would overheat and could burn. Use a higher value or a higher-wattage part.</Warning>
          ) : power > 0.125 ? (
            <Warning>Above 50% of rating: it will run warm. Good practice keeps dissipation under half the rating.</Warning>
          ) : (
            <Warning tone="ok">Comfortably within the ¼ W rating.</Warning>
          )}
        </div>
        <svg viewBox="0 0 300 90" className="mt-4 w-full" aria-hidden>
          <rect x="10" y="20" width="280" height="50" rx="25" fill="none" stroke="var(--color-line)" strokeWidth="2" />
          <line x1="30" y1="45" x2="270" y2="45" stroke="#22d3ee" strokeWidth={1 + Math.min(current * 300, 8)} className={current > 0 ? "current-flow" : ""} />
          <text x="150" y="88" textAnchor="middle" fontSize="10" fill="var(--color-muted)">
            line thickness ∝ current (illustrative)
          </text>
        </svg>
      </LabPanel>
    </div>
  );
}

export function PotentiometerLab() {
  const [pos, setPos] = useState(50);
  const [vin, setVin] = useState(5);
  const rTotal = 10_000;
  const rLower = (rTotal * pos) / 100;
  const vout = (vin * rLower) / rTotal;
  return (
    <LabPanel title="Turn the knob" mode="calculated" note="Unloaded divider. A load connected to the wiper lowers the output; use a buffer (op-amp follower) for heavy loads.">
      <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
        <svg viewBox="0 0 160 160" className="mx-auto w-40" aria-hidden>
          <circle cx="80" cy="80" r="62" fill="var(--color-navy-800)" stroke="#22d3ee" strokeOpacity="0.3" strokeWidth="10" strokeDasharray={`${(pos / 100) * 290} 400`} transform="rotate(135 80 80)" />
          <circle cx="80" cy="80" r="44" fill="var(--color-navy-700)" />
          <line x1="80" y1="80" x2={80 + 38 * Math.cos(((135 + pos * 2.7) * Math.PI) / 180)} y2={80 + 38 * Math.sin(((135 + pos * 2.7) * Math.PI) / 180)} stroke="#22d3ee" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <div className="space-y-4">
          <Slider id="pot-pos" label="Wiper position" value={pos} min={0} max={100} step={1} onChange={setPos} format={(v) => `${v}%`} />
          <Slider id="pot-vin" label="Supply" value={vin} min={1} max={12} step={0.1} onChange={setVin} format={(v) => `${v.toFixed(1)} V`} />
          <div className="grid grid-cols-3 gap-3">
            <Readout label="R (wiper–GND)" value={formatSI(rLower, "Ω")} />
            <Readout label="R (wiper–top)" value={formatSI(rTotal - rLower, "Ω")} />
            <Readout label="V wiper" value={formatSI(vout, "V")} tone="cyan" />
          </div>
          <p className="text-xs text-muted">Arduino reading (10-bit, 5 V reference): {Math.round((Math.min(vout, 5) / 5) * 1023)}</p>
        </div>
      </div>
    </LabPanel>
  );
}

export function CapacitorLab() {
  const rS = logScale(100, 1e6);
  const cS = logScale(1e-6, 1e-3);
  const [rPos, setRPos] = useState(rS.toPos(10_000));
  const [cPos, setCPos] = useState(cS.toPos(100e-6));
  const [vs, setVs] = useState(5);
  const R = rS.toValue(rPos);
  const C = cS.toValue(cPos);
  const tau = R * C;
  const tMax = 5 * tau;
  const charge = useMemo(() => Array.from({ length: 121 }, (_, i) => {
    const t = (i / 120) * tMax;
    return [t, vs * (1 - Math.exp(-t / tau))] as [number, number];
  }), [tau, tMax, vs]);
  const discharge = useMemo(() => charge.map(([t]) => [t, vs * Math.exp(-t / tau)] as [number, number]), [charge, tau, vs]);
  return (
    <LabPanel title="RC charging and discharging" mode="calculated" note="v(t) = V(1 − e^(−t/RC)). Run the same circuit numerically in the Virtual Lab's RC preset to compare with the solver.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="c-r" label="Resistance R" value={rPos} min={0} max={1000} step={1} onChange={setRPos} format={() => formatSI(R, "Ω")} />
        <Slider id="c-c" label="Capacitance C" value={cPos} min={0} max={1000} step={1} onChange={setCPos} format={() => formatSI(C, "F")} />
        <Slider id="c-v" label="Supply V" value={vs} min={1} max={12} step={0.5} onChange={setVs} format={(v) => `${v} V`} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Time constant τ" value={formatSI(tau, "s")} tone="cyan" />
        <Readout label="63.2% at τ" value={formatSI(vs * (1 - Math.exp(-1)), "V")} />
        <Readout label="~99% at 5τ" value={formatSI(5 * tau, "s")} />
      </div>
      <div className="mt-4">
        <Plot
          series={[
            { points: charge, color: "#22d3ee", label: "Charging" },
            { points: discharge, color: "#f472b6", label: "Discharging", dashed: true },
          ]}
          xLabel="time"
          yLabel="capacitor voltage (V)"
          formatX={(v) => formatSI(v, "s", 2)}
          formatY={(v) => v.toFixed(1)}
          markers={[{ x: tau, y: vs * (1 - Math.exp(-1)), label: "τ" }]}
        />
      </div>
    </LabPanel>
  );
}

export function InductorLab() {
  const [L, setL] = useState(100e-6);
  const [f, setF] = useState(10_000);
  const R = 10;
  const tau = L / R;
  const xl = 2 * Math.PI * f * L;
  const curve = Array.from({ length: 101 }, (_, i) => {
    const t = (i / 100) * 5 * tau;
    return [t, (5 / R) * (1 - Math.exp(-t / tau))] as [number, number];
  });
  return (
    <LabPanel title="RL current rise and reactance" mode="calculated" note="5 V step into L in series with 10 Ω: i(t) = (V/R)(1 − e^(−tR/L)). X_L = 2πfL.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="l-l" label="Inductance" value={L * 1e6} min={10} max={1000} step={10} onChange={(v) => setL(v * 1e-6)} format={(v) => `${v} µH`} />
        <Slider id="l-f" label="Frequency for X_L" value={f} min={100} max={1_000_000} step={100} onChange={setF} format={(v) => formatSI(v, "Hz")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="τ = L/R" value={formatSI(tau, "s")} tone="cyan" />
        <Readout label="Final current" value="500 mA" />
        <Readout label="X_L" value={formatSI(xl, "Ω")} tone="emerald" />
      </div>
      <div className="mt-4">
        <Plot series={[{ points: curve, color: "#5eead4", label: "Inductor current" }]} xLabel="time" yLabel="current (A)" formatX={(v) => formatSI(v, "s", 2)} formatY={(v) => v.toFixed(2)} />
      </div>
    </LabPanel>
  );
}
