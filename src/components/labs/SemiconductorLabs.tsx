"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/visuals/Plot";
import { Readout, Slider } from "@/components/ui/primitives";
import { formatSI } from "@/lib/format";
import { solveCircuit, THERMAL_VOLTAGE, type DiodeModel } from "@/lib/sim/solver";
import { BJT_MODELS, DIODE_MODELS, LED_COLORS, ledModel } from "@/lib/sim/models";
import { LabPanel, Select, Warning, logScale } from "./shared";

function ivCurve(model: DiodeModel, vMin: number, vMax: number, iMax: number) {
  // Solve V source + tiny R + diode to include series resistance properly
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= 80; i++) {
    const v = vMin + ((vMax - vMin) * i) / 80;
    const r = solveCircuit([
      { kind: "V", id: "V", p: "a", n: "0", V: v },
      { kind: "D", id: "D", a: "a", k: "0", model },
    ]);
    const cur = r.ok ? r.elements.D.current : NaN;
    if (Number.isFinite(cur)) pts.push([v, Math.min(cur, iMax * 1.2)]);
  }
  return pts;
}

export function LedLab() {
  const rS = logScale(10, 10_000);
  const [color, setColor] = useState("red");
  const [vs, setVs] = useState(5);
  const [rPos, setRPos] = useState(rS.toPos(220));
  const [reversed, setReversed] = useState(false);
  const R = rS.toValue(rPos);
  const led = LED_COLORS.find((c) => c.key === color)!;
  const model = ledModel(color);
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "V1", p: "a", n: "0", V: vs },
        { kind: "R", id: "R1", a: "a", b: "b", R },
        reversed ? { kind: "D", id: "D1", a: "0", k: "b", model } : { kind: "D", id: "D1", a: "b", k: "0", model },
      ]),
    [vs, R, model, reversed],
  );
  const iLed = res.ok ? (reversed ? -res.elements.D1.current : res.elements.D1.current) : 0;
  const vLed = res.ok ? Math.abs(res.elements.D1.voltage) : 0;
  const pR = res.ok ? res.elements.R1.power : 0;
  const brightness = Math.max(0, Math.min(1, iLed / 0.02));
  const iv = useMemo(() => ivCurve(model, 0, led.vf + 0.6, 0.04), [model, led.vf]);
  const idealR = Math.max(0, (vs - led.vf) / 0.015);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="LED + resistor circuit" mode="simulated" note={`LED modelled with a Shockley fit for a typical ${led.label.toLowerCase()} 5 mm LED (V_F ≈ ${led.vf} V at 20 mA). Brightness glow is proportional to the simulated current.`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="led-color" label="LED colour" value={color} onChange={setColor} options={LED_COLORS.map((c) => ({ value: c.key, label: `${c.label} (${c.wavelength})` }))} />
          <label className="flex items-end gap-2 pb-2 text-sm text-muted">
            <input type="checkbox" checked={reversed} onChange={(e) => setReversed(e.target.checked)} /> Insert LED backwards
          </label>
          <Slider id="led-v" label="Supply voltage" value={vs} min={0} max={12} step={0.1} onChange={setVs} format={(v) => `${v.toFixed(1)} V`} />
          <Slider id="led-r" label="Series resistor" value={rPos} min={0} max={1000} step={1} onChange={setRPos} format={() => formatSI(R, "Ω")} />
        </div>
        <div className="mt-4 flex items-center justify-center rounded-xl border border-line bg-navy-950 py-6">
          <svg viewBox="0 0 240 120" className="w-64" aria-label={`LED brightness ${Math.round(brightness * 100)}%`}>
            <defs>
              <radialGradient id="glow">
                <stop offset="0" stopColor={led.hex} stopOpacity={0.9 * brightness} />
                <stop offset="1" stopColor={led.hex} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="120" cy="50" r="55" fill="url(#glow)" />
            <path d="M100 75 V40 A20 20 0 0 1 140 40 V75 Z" fill={led.hex} opacity={0.25 + 0.75 * brightness} stroke={led.hex} />
            <rect x="96" y="75" width="48" height="6" fill={led.hex} opacity="0.6" />
            <line x1="110" y1="81" x2="110" y2="115" stroke="#c0c6cf" strokeWidth="3" />
            <line x1="130" y1="81" x2="130" y2="108" stroke="#c0c6cf" strokeWidth="3" />
          </svg>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Readout label="LED current" value={formatSI(iLed, "A")} tone={iLed > led.maxCurrent ? "danger" : "emerald"} />
          <Readout label="LED voltage" value={formatSI(vLed, "V")} tone="cyan" />
          <Readout label="Resistor power" value={formatSI(pR, "W")} tone={pR > 0.25 ? "danger" : "ink"} />
        </div>
        <div className="mt-3 space-y-2">
          {reversed && <Warning>The LED is reverse-biased: essentially no current flows and it stays dark.{vs > 5 && " Reverse voltage exceeds the typical 5 V rating!"}</Warning>}
          {!reversed && iLed > led.maxCurrent && <Warning tone="danger">{formatSI(iLed, "A")} exceeds the ~{formatSI(led.maxCurrent, "A")} absolute maximum. A real LED would degrade or fail.</Warning>}
          {!reversed && vs > led.vf && <p className="text-xs text-muted">Design tip: for 15 mA, R = (V_s − V_F)/I = ({vs.toFixed(1)} − {led.vf})/0.015 = {formatSI(idealR, "Ω")}.</p>}
        </div>
      </LabPanel>
      <LabPanel title="LED I–V characteristic" mode="simulated" note="Each point is solved with the same device model. Notice how current rises sharply once the forward voltage is reached: that is why a series resistor is essential.">
        <Plot
          series={[{ points: iv, color: led.hex, label: `${led.label} LED` }]}
          xLabel="forward voltage (V)"
          yLabel="current (A)"
          yDomain={[0, 0.04]}
          formatX={(v) => v.toFixed(1)}
          formatY={(v) => formatSI(v, "A", 2)}
          markers={!reversed && res.ok ? [{ x: vLed, y: Math.min(iLed, 0.04), label: "operating point" }] : []}
        />
      </LabPanel>
    </div>
  );
}

export function DiodeLab() {
  const [part, setPart] = useState<"1N4007" | "1N4148">("1N4007");
  const [vs, setVs] = useState(5);
  const [R, setR] = useState(470);
  const model = DIODE_MODELS[part].model;
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "V1", p: "a", n: "0", V: vs },
        { kind: "R", id: "R1", a: "a", b: "b", R },
        { kind: "D", id: "D1", a: "b", k: "0", model },
      ]),
    [vs, R, model],
  );
  const iv = useMemo(() => ivCurve(model, -0.2, 1.0, 0.2), [model]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="Forward-biased diode" mode="simulated" note={`Uses the widely published SPICE parameters for the ${part}.`}>
        <Select id="d-part" label="Diode" value={part} onChange={setPart} options={[{ value: "1N4007", label: "1N4007 rectifier" }, { value: "1N4148", label: "1N4148 small-signal" }]} />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Slider id="d-v" label="Supply (negative = reverse bias)" value={vs} min={-12} max={12} step={0.1} onChange={setVs} format={(v) => `${v.toFixed(1)} V`} />
          <Slider id="d-r" label="Series resistor" value={R} min={10} max={10_000} step={10} onChange={setR} format={(v) => formatSI(v, "Ω")} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Readout label="Diode current" value={res.ok ? formatSI(res.elements.D1.current, "A") : "—"} tone="emerald" />
          <Readout label="Diode voltage" value={res.ok ? formatSI(res.elements.D1.voltage, "V") : "—"} tone="cyan" />
        </div>
        <p className="mt-3 text-sm text-muted">
          {vs >= 0 ? "Forward biased: the drop stays near 0.6–0.8 V while current changes a lot." : "Reverse biased: only nano-amps of leakage flow."}
        </p>
      </LabPanel>
      <LabPanel title={`${part} I–V curve`} mode="simulated">
        <Plot series={[{ points: iv, color: "#22d3ee", label: part }]} xLabel="voltage (V)" yLabel="current (A)" yDomain={[0, 0.2]} formatX={(v) => v.toFixed(2)} formatY={(v) => formatSI(v, "A", 2)} />
        <p className="mt-2 text-xs text-muted">Shockley: I = I_S(e^(V/nV_T) − 1), V_T = {(THERMAL_VOLTAGE * 1000).toFixed(1)} mV at 300 K.</p>
      </LabPanel>
    </div>
  );
}

export function ZenerLab() {
  const [vin, setVin] = useState(12);
  const [R, setR] = useState(150);
  const [rl, setRl] = useState(1000);
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "V1", p: "a", n: "0", V: vin },
        { kind: "R", id: "RS", a: "a", b: "z", R },
        { kind: "D", id: "DZ", a: "0", k: "z", model: DIODE_MODELS.ZENER_5V1.model },
        { kind: "R", id: "RL", a: "z", b: "0", R: rl },
      ]),
    [vin, R, rl],
  );
  const vz = res.ok ? res.nodeVoltages.z : 0;
  const iz = res.ok ? -res.elements.DZ.current : 0;
  const pz = vz * iz;
  return (
    <LabPanel title="Zener shunt regulator" mode="simulated" note="Zener breakdown modelled SPICE-style with V_Z = 5.1 V at I_ZT = 49 mA plus 1 Ω series resistance.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="z-v" label="Input voltage" value={vin} min={0} max={20} step={0.1} onChange={setVin} format={(v) => `${v.toFixed(1)} V`} />
        <Slider id="z-r" label="Series resistor" value={R} min={47} max={1000} step={1} onChange={setR} format={(v) => formatSI(v, "Ω")} />
        <Slider id="z-l" label="Load resistance" value={rl} min={50} max={10_000} step={10} onChange={setRl} format={(v) => formatSI(v, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Output" value={formatSI(vz, "V")} tone="cyan" />
        <Readout label="Zener current" value={formatSI(iz, "A")} tone="emerald" />
        <Readout label="Zener power" value={formatSI(pz, "W")} tone={pz > 1 ? "danger" : "ink"} />
      </div>
      <div className="mt-3">
        {iz < 0.001 ? <Warning>Zener current is too low: the output has dropped out of regulation. Reduce the series resistor or the load current.</Warning> : pz > 1 ? <Warning tone="danger">Zener dissipation exceeds 1 W.</Warning> : <Warning tone="ok">Regulating: the Zener absorbs the excess current.</Warning>}
      </div>
    </LabPanel>
  );
}

export function BjtLab() {
  const [part, setPart] = useState<"BC547B" | "2N2222A">("2N2222A");
  const [vin, setVin] = useState(5);
  const [rb, setRb] = useState(10_000);
  const [rc, setRc] = useState(330);
  const vcc = 5;
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "VCC", p: "vcc", n: "0", V: vcc },
        { kind: "V", id: "VIN", p: "in", n: "0", V: vin },
        { kind: "R", id: "RB", a: "in", b: "b", R: rb },
        { kind: "R", id: "RC", a: "vcc", b: "c", R: rc },
        { kind: "NPN", id: "Q1", c: "c", b: "b", e: "0", model: BJT_MODELS[part].model },
      ]),
    [vin, rb, rc, part],
  );
  const ic = res.ok ? res.elements.Q1.current : 0;
  const ib = res.ok ? res.elements.Q1.extra?.ib ?? 0 : 0;
  const vce = res.ok ? res.elements.Q1.voltage : 0;
  const region = ib < 1e-7 ? "Cut-off (OFF)" : vce < 0.3 ? "Saturation (fully ON switch)" : "Active (amplifying)";
  return (
    <LabPanel title="NPN transistor as a switch / amplifier" mode="simulated" note={`Ebers–Moll transport model with published ${part} parameters (β_F ≈ ${BJT_MODELS[part].model.betaF}). Real β varies widely between parts.`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select id="q-part" label="Transistor" value={part} onChange={setPart} options={[{ value: "2N2222A", label: "2N2222A" }, { value: "BC547B", label: "BC547B" }]} />
        <Slider id="q-vin" label="Base drive voltage" value={vin} min={0} max={5} step={0.05} onChange={setVin} format={(v) => `${v.toFixed(2)} V`} />
        <Slider id="q-rb" label="Base resistor R_B" value={rb} min={1000} max={1_000_000} step={1000} onChange={setRb} format={(v) => formatSI(v, "Ω")} />
        <Slider id="q-rc" label="Collector load R_C" value={rc} min={47} max={10_000} step={1} onChange={setRc} format={(v) => formatSI(v, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Readout label="I_B" value={formatSI(ib, "A")} />
        <Readout label="I_C" value={formatSI(ic, "A")} tone="emerald" />
        <Readout label="V_CE" value={formatSI(vce, "V")} tone="cyan" />
        <Readout label="I_C / I_B" value={ib > 1e-9 ? (ic / ib).toFixed(0) : "—"} />
      </div>
      <p className="mt-3 rounded-lg border border-line bg-navy-950/60 px-3 py-2 text-sm">
        Region: <span className="font-semibold text-cyan-ohm">{region}</span>
      </p>
      {ic > BJT_MODELS[part].maxIc && <div className="mt-2"><Warning tone="danger">Collector current exceeds the {part} rating.</Warning></div>}
    </LabPanel>
  );
}

/** Interpolate the IRLZ44N maximum R_DS(on) from its datasheet points (4 V, 5 V, 10 V). */
function rdsOn(vgs: number): number | null {
  const pts: Array<[number, number]> = [[4, 0.035], [5, 0.025], [10, 0.022]];
  if (vgs < 4) return null;
  if (vgs >= 10) return 0.022;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (vgs >= x0 && vgs <= x1) return y0 + ((y1 - y0) * (vgs - x0)) / (x1 - x0);
  }
  return null;
}

export function MosfetLab() {
  const [vgs, setVgs] = useState(0);
  const [iload, setIload] = useState(5);
  const vth = 1.5; // mid of 1.0–2.0 V datasheet range
  const channel = Math.max(0, Math.min(1, (vgs - vth) / 3));
  const r = rdsOn(vgs);
  const region = vgs < 1 ? "Cut-off: no channel" : vgs < 4 ? "Partially enhanced: not characterised for switching" : "Fully enhanced: low R_DS(on)";
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="Channel formation (cross-section)" mode="illustrative" note="Animation shows how gate voltage attracts electrons to form an N-channel. Electron density shown is qualitative.">
        <Slider id="m-vgs" label="Gate–source voltage V_GS" value={vgs} min={0} max={10} step={0.1} onChange={setVgs} format={(v) => `${v.toFixed(1)} V`} />
        <svg viewBox="0 0 320 200" className="mt-4 w-full" aria-label={`MOSFET cross-section, channel ${Math.round(channel * 100)}% formed`}>
          <rect x="10" y="80" width="300" height="110" fill="#3b2a5a" />
          <text x="160" y="180" textAnchor="middle" fontSize="11" fill="#e9d5ff">P-type body</text>
          <rect x="20" y="80" width="70" height="40" rx="6" fill="#1e3a8a" />
          <rect x="230" y="80" width="70" height="40" rx="6" fill="#1e3a8a" />
          <text x="55" y="105" textAnchor="middle" fontSize="11" fill="#bfdbfe">N+ Source</text>
          <text x="265" y="105" textAnchor="middle" fontSize="11" fill="#bfdbfe">N+ Drain</text>
          <rect x="80" y="70" width="160" height="10" fill="#94a3b8" />
          <text x="160" y="66" textAnchor="middle" fontSize="9" fill="#cbd5e1">SiO₂ gate oxide</text>
          <rect x="80" y="40" width="160" height="18" fill="#22d3ee" opacity={0.3 + 0.7 * Math.min(vgs / 10, 1)} />
          <text x="160" y="53" textAnchor="middle" fontSize="11" fill="#082f49" fontWeight="bold">Gate +{vgs.toFixed(1)} V</text>
          <rect x="88" y="80" width="144" height="8" fill="#38bdf8" opacity={channel} />
          {Array.from({ length: Math.round(channel * 24) }, (_, i) => (
            <circle key={i} cx={92 + (i % 12) * 12} cy={84 + Math.floor(i / 12) * 6} r="2" fill="#e0f2fe" />
          ))}
          {channel > 0.05 && <line x1="230" y1="84" x2="90" y2="84" stroke="#fbbf24" strokeWidth="2" className="current-flow" />}
        </svg>
        <p className="mt-2 text-sm">
          <span className="text-muted">State:</span> <span className="font-semibold text-cyan-ohm">{region}</span>
        </p>
      </LabPanel>
      <LabPanel title="IRLZ44N switching a load" mode="calculated" note="Conduction loss uses the datasheet's maximum R_DS(on) at 4 V, 5 V and 10 V (linear interpolation between). Below 4 V the datasheet does not specify R_DS(on), so no number is shown.">
        <Slider id="m-i" label="Load current" value={iload} min={0.5} max={20} step={0.5} onChange={setIload} format={(v) => `${v.toFixed(1)} A`} />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Readout label="R_DS(on) max" value={r ? formatSI(r, "Ω") : "not specified"} tone="cyan" />
          <Readout label="Conduction loss" value={r ? formatSI(iload * iload * r, "W") : "—"} tone={r && iload * iload * r > 1.5 ? "warn" : "emerald"} />
          <Readout label="V_DS drop" value={r ? formatSI(iload * r, "V") : "—"} />
        </div>
        <div className="mt-3 space-y-2">
          {vgs < 1 && <Warning>Gate below threshold (1.0–2.0 V): the MOSFET is off and blocks the load.</Warning>}
          {vgs >= 1 && vgs < 4 && <Warning tone="danger">Partially on: the MOSFET would act as a resistor and dissipate heavily. Drive the gate to ≥ 4.5–5 V for switching.</Warning>}
          {r && iload * iload * r > 1.5 && <Warning>Above ~1.5 W a TO-220 needs a heatsink.</Warning>}
          <p className="text-xs text-muted">ESP32 pins give 3.3 V: below the 4 V characterisation point. Use a gate driver or a MOSFET specified at 2.5–3.3 V.</p>
        </div>
      </LabPanel>
    </div>
  );
}

export function SwitchLab() {
  const [pressed, setPressed] = useState(false);
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
        { kind: "SW", id: "S1", a: "a", b: "s", closed: pressed },
        { kind: "R", id: "R1", a: "s", b: "l", R: 220 },
        { kind: "D", id: "D1", a: "l", k: "0", model: ledModel("green") },
      ]),
    [pressed],
  );
  const i = res.ok ? res.elements.D1.current : 0;
  const bounce = Array.from({ length: 200 }, (_, k) => {
    const t = k * 0.05;
    let v = t < 1 ? 5 : 0;
    if (t >= 1 && t < 3.5) v = Math.sin(t * 13) * Math.sin(t * 7.3) > 0.1 ? 5 : 0;
    return [t, v] as [number, number];
  });
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="Push to light" mode="simulated">
        <button
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onMouseLeave={() => setPressed(false)}
          onTouchStart={() => setPressed(true)}
          onTouchEnd={() => setPressed(false)}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setPressed(true)}
          onKeyUp={() => setPressed(false)}
          className={`mx-auto flex h-24 w-24 items-center justify-center rounded-2xl border-4 text-sm font-semibold transition ${pressed ? "translate-y-1 border-emerald-ohm bg-emerald-ohm/20" : "border-line bg-navy-800"}`}
        >
          {pressed ? "Pressed" : "Hold me"}
        </button>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Readout label="LED current" value={formatSI(i, "A")} tone="emerald" />
          <Readout label="Switch" value={pressed ? "Closed" : "Open"} tone="cyan" />
        </div>
      </LabPanel>
      <LabPanel title="Contact bounce" mode="illustrative" note="A representative bounce pattern (real bounce is random and lasts ~1–10 ms). Firmware debouncing waits until the signal is stable.">
        <Plot series={[{ points: bounce, color: "#fbbf24", label: "Pin voltage (pull-up)" }]} xLabel="time (ms)" yLabel="V" yDomain={[0, 5.5]} formatX={(v) => v.toFixed(1)} formatY={(v) => v.toFixed(0)} />
      </LabPanel>
    </div>
  );
}
