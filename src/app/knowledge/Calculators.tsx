"use client";

import { useState, type ReactNode } from "react";
import { formatSI, parseSI } from "@/lib/format";
import { nextStandardValue, E24 } from "@/lib/resistor";
import { ModeBadge } from "@/components/ui/primitives";

function Field({ label, value, onChange, unit, hint }: { label: string; value: string; onChange: (v: string) => void; unit: string; hint?: string }) {
  const ok = parseSI(value) !== null;
  return (
    <label className="block text-sm">
      <span className="text-muted">{label}</span>
      <div className="mt-1 flex items-center rounded-lg border border-line bg-navy-950 focus-within:border-cyan-ohm">
        <input value={value} onChange={(e) => onChange(e.target.value)} className={`w-full bg-transparent px-3 py-2 font-mono ${ok ? "text-ink" : "text-danger"}`} inputMode="decimal" aria-invalid={!ok} />
        <span className="pr-3 text-muted">{unit}</span>
      </div>
      {hint && <span className="mt-0.5 block text-[11px] text-muted/80">{hint}</span>}
    </label>
  );
}

/** The last child is rendered as the result panel; the others are input fields. */
function Calc({ title, formula, children }: { title: string; formula: string; children: ReactNode[] }) {
  const fields = children.slice(0, -1);
  const result = children[children.length - 1];
  return (
    <div className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-heading">{title}</h3>
        <ModeBadge mode="calculated" />
      </div>
      <p className="mt-1 font-mono text-xs text-cyan-bright">{formula}</p>
      <div className="mt-4 grid gap-3">{fields}</div>
      <div className="mt-4 rounded-lg border border-line bg-navy-950/60 p-3 text-sm">{result}</div>
    </div>
  );
}

const v = (s: string) => parseSI(s);
const show = (x: number | null, unit: string) => (x === null || !Number.isFinite(x) ? "—" : formatSI(x, unit));

function OhmsLaw() {
  const [V, setV] = useState("9");
  const [R, setR] = useState("470");
  const vv = v(V);
  const rr = v(R);
  const I = vv !== null && rr ? vv / rr : null;
  return (
    <Calc title="Ohm's law & power" formula="I = V / R,  P = V × I">
      <Field label="Voltage" value={V} onChange={setV} unit="V" />
      <Field label="Resistance" value={R} onChange={setR} unit="Ω" hint="Accepts SI shorthand: 4.7k, 1M, 220" />
      <>
        Current <span className="font-mono text-emerald-ohm">{show(I, "A")}</span> · Power <span className="font-mono text-cyan-ohm">{show(I !== null && vv !== null ? vv * I : null, "W")}</span>
      </>
    </Calc>
  );
}

function LedResistor() {
  const [Vs, setVs] = useState("5");
  const [Vf, setVf] = useState("2.0");
  const [If, setIf] = useState("10m");
  const a = v(Vs);
  const b = v(Vf);
  const c = v(If);
  const R = a !== null && b !== null && c ? (a - b) / c : null;
  const std = R && R > 0 ? nextStandardValue(R, E24) : null;
  return (
    <Calc title="LED series resistor" formula="R = (V_supply − V_F) / I_F">
      <Field label="Supply voltage" value={Vs} onChange={setVs} unit="V" />
      <Field label="LED forward voltage" value={Vf} onChange={setVf} unit="V" hint="From the LED datasheet (red ≈ 2.0 V typical)" />
      <Field label="Desired current" value={If} onChange={setIf} unit="A" hint="10m = 10 mA" />
      {R !== null && R <= 0 ? (
        <span className="text-danger">Supply must be higher than the forward voltage.</span>
      ) : (
        <>
          Exact <span className="font-mono text-ink">{show(R, "Ω")}</span> · next E24 value up <span className="font-mono text-emerald-ohm">{show(std, "Ω")}</span>
          {std && a !== null && b !== null && (
            <span className="block text-xs text-muted">
              With {formatSI(std, "Ω")}: I ≈ {formatSI((a - b) / std, "A")}, resistor dissipates {formatSI(((a - b) * (a - b)) / std, "W")}
            </span>
          )}
        </>
      )}
    </Calc>
  );
}

function Divider() {
  const [Vin, setVin] = useState("9");
  const [R1, setR1] = useState("10k");
  const [R2, setR2] = useState("4.7k");
  const a = v(Vin);
  const r1 = v(R1);
  const r2 = v(R2);
  const out = a !== null && r1 !== null && r2 !== null && r1 + r2 > 0 ? (a * r2) / (r1 + r2) : null;
  return (
    <Calc title="Voltage divider (unloaded)" formula="V_out = V_in × R2 / (R1 + R2)">
      <Field label="Input voltage" value={Vin} onChange={setVin} unit="V" />
      <Field label="R1 (top)" value={R1} onChange={setR1} unit="Ω" />
      <Field label="R2 (bottom)" value={R2} onChange={setR2} unit="Ω" />
      <>
        V_out <span className="font-mono text-emerald-ohm">{show(out, "V")}</span> · divider current <span className="font-mono text-ink">{show(a !== null && r1 !== null && r2 !== null ? a / (r1 + r2) : null, "A")}</span>
        <span className="block text-xs text-muted">A load connected to V_out lowers it; keep the load resistance ≥ 10× R2.</span>
      </>
    </Calc>
  );
}

function RcTime() {
  const [R, setR] = useState("10k");
  const [C, setC] = useState("100u");
  const r = v(R);
  const c = v(C);
  const tau = r !== null && c !== null ? r * c : null;
  return (
    <Calc title="RC time constant" formula="τ = R × C,  f_c = 1 / (2π R C)">
      <Field label="Resistance" value={R} onChange={setR} unit="Ω" />
      <Field label="Capacitance" value={C} onChange={setC} unit="F" hint="100u = 100 µF" />
      <>
        τ <span className="font-mono text-emerald-ohm">{show(tau, "s")}</span> · 99% charged after 5τ = <span className="font-mono text-ink">{show(tau !== null ? 5 * tau : null, "s")}</span> · cut-off <span className="font-mono text-cyan-ohm">{show(tau ? 1 / (2 * Math.PI * tau) : null, "Hz")}</span>
      </>
    </Calc>
  );
}

function Astable555() {
  const [R1, setR1] = useState("1k");
  const [R2, setR2] = useState("10k");
  const [C, setC] = useState("10u");
  const a = v(R1);
  const b = v(R2);
  const c = v(C);
  const ok = a !== null && b !== null && c !== null && a > 0 && b > 0 && c > 0;
  const th = ok ? 0.693 * (a + b) * c : null;
  const tl = ok ? 0.693 * b * c : null;
  return (
    <Calc title="NE555 astable" formula="t_H = 0.693(R1+R2)C,  t_L = 0.693·R2·C">
      <Field label="R1" value={R1} onChange={setR1} unit="Ω" />
      <Field label="R2" value={R2} onChange={setR2} unit="Ω" />
      <Field label="C" value={C} onChange={setC} unit="F" />
      <>
        Frequency <span className="font-mono text-emerald-ohm">{show(th && tl ? 1 / (th + tl) : null, "Hz")}</span> · duty <span className="font-mono text-ink">{th && tl ? `${((th / (th + tl)) * 100).toFixed(1)} %` : "—"}</span>
        <span className="block text-xs text-muted">Ideal-timer formulas from the TI NE555 datasheet; real timing varies with component tolerance.</span>
      </>
    </Calc>
  );
}

function Lm317() {
  const [R1, setR1] = useState("240");
  const [R2, setR2] = useState("720");
  const a = v(R1);
  const b = v(R2);
  const out = a && b !== null ? 1.25 * (1 + b / a) : null;
  return (
    <Calc title="LM317 output voltage" formula="V_out = 1.25 V × (1 + R2 / R1)">
      <Field label="R1 (OUT → ADJ)" value={R1} onChange={setR1} unit="Ω" />
      <Field label="R2 (ADJ → GND)" value={R2} onChange={setR2} unit="Ω" />
      <>
        V_out ≈ <span className="font-mono text-emerald-ohm">{show(out, "V")}</span>
        <span className="block text-xs text-muted">Uses the 1.25 V typical reference and neglects I_ADJ (≈50 µA), per the TI LM317 datasheet. Input must be ≥ V_out + ~3 V dropout.</span>
      </>
    </Calc>
  );
}

function Reactance() {
  const [f, setF] = useState("50");
  const [C, setC] = useState("1u");
  const [L, setL] = useState("10m");
  const ff = v(f);
  const c = v(C);
  const l = v(L);
  return (
    <Calc title="Reactance" formula="X_C = 1 / (2π f C),  X_L = 2π f L">
      <Field label="Frequency" value={f} onChange={setF} unit="Hz" />
      <Field label="Capacitance" value={C} onChange={setC} unit="F" />
      <Field label="Inductance" value={L} onChange={setL} unit="H" />
      <>
        X_C <span className="font-mono text-emerald-ohm">{show(ff && c ? 1 / (2 * Math.PI * ff * c) : null, "Ω")}</span> · X_L <span className="font-mono text-cyan-ohm">{show(ff !== null && l !== null ? 2 * Math.PI * ff * l : null, "Ω")}</span>
      </>
    </Calc>
  );
}

export function Calculators() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <OhmsLaw />
      <LedResistor />
      <Divider />
      <RcTime />
      <Astable555 />
      <Lm317 />
      <Reactance />
    </div>
  );
}
