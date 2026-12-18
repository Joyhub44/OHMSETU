"use client";

import { useMemo, useState } from "react";
import { Plot } from "@/components/visuals/Plot";
import { Readout, Slider } from "@/components/ui/primitives";
import { formatSI } from "@/lib/format";
import { LabPanel, Select, Warning, logScale } from "./shared";

export function OpAmpLab() {
  const [config, setConfig] = useState<"noninv" | "inv">("noninv");
  const [rf, setRf] = useState(40_000);
  const [rg, setRg] = useState(10_000);
  const [vin, setVin] = useState(0.25);
  const vplus = 5;
  const gain = config === "noninv" ? 1 + rf / rg : -rf / rg;
  const ideal = gain * vin;
  const vmax = vplus - 1.5; // LM358 typical output high limit at light load
  const vout = Math.max(0, Math.min(vmax, ideal));
  const clipped = Math.abs(vout - ideal) > 1e-6;
  const wave = Array.from({ length: 121 }, (_, i) => {
    const t = (i / 120) * 2;
    const vi = vin * (0.5 + 0.5 * Math.sin(2 * Math.PI * t));
    return [t, vi] as [number, number];
  });
  const outWave = wave.map(([t, vi]) => [t, Math.max(0, Math.min(vmax, gain * vi))] as [number, number]);
  return (
    <LabPanel title="LM358 amplifier on a single 5 V supply" mode="calculated" note="Ideal closed-loop gain with the LM358's output range on a 5 V single supply (≈0 V to V+ − 1.5 V). Bandwidth effects are ignored at these low frequencies.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select id="op-cfg" label="Configuration" value={config} onChange={setConfig} options={[{ value: "noninv", label: "Non-inverting: G = 1 + Rf/Rg" }, { value: "inv", label: "Inverting: G = −Rf/Rin" }]} />
        <Slider id="op-vin" label="Input peak (offset sine, V)" value={vin} min={0} max={2} step={0.01} onChange={setVin} format={(v) => `${v.toFixed(2)} V`} />
        <Slider id="op-rf" label="Rf" value={rf} min={1000} max={200_000} step={1000} onChange={setRf} format={(v) => formatSI(v, "Ω")} />
        <Slider id="op-rg" label={config === "noninv" ? "Rg" : "Rin"} value={rg} min={1000} max={100_000} step={1000} onChange={setRg} format={(v) => formatSI(v, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Gain" value={gain.toFixed(2)} tone="cyan" />
        <Readout label="Ideal peak out" value={formatSI(ideal, "V")} />
        <Readout label="Actual peak out" value={formatSI(vout, "V")} tone={clipped ? "warn" : "emerald"} />
      </div>
      <div className="mt-4">
        <Plot series={[{ points: wave, color: "#94a3c4", label: "Input" }, { points: outWave, color: "#22d3ee", label: "Output" }]} xLabel="time (cycles)" yLabel="V" yDomain={[0, 5]} formatX={(v) => v.toFixed(1)} formatY={(v) => v.toFixed(1)} />
      </div>
      {clipped && <div className="mt-2"><Warning>{config === "inv" ? "A single-supply inverting amplifier cannot output negative voltages: the output is stuck at 0 V. Bias the input around mid-supply or use a dual supply." : "Output clips at the LM358's output limit."}</Warning></div>}
    </LabPanel>
  );
}

export function Timer555Lab() {
  const rS = logScale(1000, 1_000_000);
  const cS = logScale(1e-9, 1e-4);
  const [r1p, setR1p] = useState(rS.toPos(1000));
  const [r2p, setR2p] = useState(rS.toPos(10_000));
  const [cp, setCp] = useState(cS.toPos(47e-6));
  const R1 = rS.toValue(r1p);
  const R2 = rS.toValue(r2p);
  const C = cS.toValue(cp);
  const vcc = 5;
  const tHigh = 0.693 * (R1 + R2) * C;
  const tLow = 0.693 * R2 * C;
  const T = tHigh + tLow;
  const f = 1 / T;
  const duty = tHigh / T;
  const waves = useMemo(() => {
    const cap: Array<[number, number]> = [];
    const out: Array<[number, number]> = [];
    const total = 3 * T;
    for (let i = 0; i <= 300; i++) {
      const t = (i / 300) * total;
      const tc = t % T;
      let vc: number;
      if (tc < tHigh) {
        // charging from Vcc/3 toward Vcc with tau = (R1+R2)C
        vc = vcc - (vcc - vcc / 3) * Math.exp(-tc / ((R1 + R2) * C));
        out.push([t, vcc]);
      } else {
        vc = ((2 * vcc) / 3) * Math.exp(-(tc - tHigh) / (R2 * C));
        out.push([t, 0]);
      }
      cap.push([t, vc]);
    }
    return { cap, out };
  }, [T, tHigh, R1, R2, C]);
  return (
    <LabPanel title="555 astable oscillator" mode="calculated" note="Capacitor swings between ⅓ and ⅔ of V_CC. Waveforms follow the exponential RC equations used to derive f = 1.44/((R1+2R2)C).">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="t-r1" label="R1" value={r1p} min={0} max={1000} step={1} onChange={setR1p} format={() => formatSI(R1, "Ω")} />
        <Slider id="t-r2" label="R2" value={r2p} min={0} max={1000} step={1} onChange={setR2p} format={() => formatSI(R2, "Ω")} />
        <Slider id="t-c" label="C" value={cp} min={0} max={1000} step={1} onChange={setCp} format={() => formatSI(C, "F")} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Readout label="Frequency" value={formatSI(f, "Hz")} tone="cyan" />
        <Readout label="Period" value={formatSI(T, "s")} />
        <Readout label="Duty cycle" value={`${(duty * 100).toFixed(1)}%`} tone="emerald" />
        <Readout label="t_high / t_low" value={`${formatSI(tHigh, "s", 2)} / ${formatSI(tLow, "s", 2)}`} />
      </div>
      <div className="mt-4">
        <Plot
          series={[
            { points: waves.out, color: "#22d3ee", label: "Output (pin 3)" },
            { points: waves.cap, color: "#f472b6", label: "Capacitor (pins 2/6)" },
          ]}
          xLabel="time"
          yLabel="V"
          yDomain={[0, 5.5]}
          formatX={(v) => formatSI(v, "s", 2)}
          formatY={(v) => v.toFixed(1)}
        />
      </div>
      {R1 < 1000 && <Warning>R1 below 1 kΩ loads the discharge transistor heavily.</Warning>}
    </LabPanel>
  );
}

export function RegulatorLab() {
  const [vin, setVin] = useState(12);
  const [iout, setIout] = useState(0.5);
  const dropout = 2;
  const regulating = vin >= 5 + dropout;
  const vout = regulating ? 5 : Math.max(0, vin - dropout);
  const p = Math.max(0, (vin - vout) * iout);
  const eff = vin > 0 ? (vout * iout) / (vin * (iout + 0.006)) : 0;
  // TO-220 junction-to-ambient ≈ 50–65 °C/W without heatsink (package dependent)
  const tRise = p * 50;
  return (
    <LabPanel title="LM7805 heat and efficiency" mode="calculated" note="Uses the datasheet's typical 2 V dropout and ≈6 mA quiescent current. Temperature rise assumes θ_JA ≈ 50 °C/W (TO-220, no heatsink; check your package's value).">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="r-vin" label="Input voltage" value={vin} min={5} max={35} step={0.5} onChange={setVin} format={(v) => `${v.toFixed(1)} V`} />
        <Slider id="r-i" label="Load current" value={iout} min={0.01} max={1.5} step={0.01} onChange={setIout} format={(v) => formatSI(v, "A")} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Readout label="Output" value={formatSI(vout, "V")} tone={regulating ? "emerald" : "warn"} />
        <Readout label="Dissipation" value={formatSI(p, "W")} tone={p > 2 ? "danger" : "ink"} />
        <Readout label="Efficiency" value={`${(eff * 100).toFixed(0)}%`} tone="cyan" />
        <Readout label="Temp rise (no heatsink)" value={`${tRise.toFixed(0)} °C`} tone={tRise > 100 ? "danger" : "ink"} />
      </div>
      <div className="mt-3 space-y-2">
        {!regulating && <Warning>Input below ~7 V: the regulator is in dropout and the output sags below 5 V.</Warning>}
        {tRise > 100 && <Warning tone="danger">Junction would exceed safe temperature without a heatsink; thermal shutdown will trigger. Add a heatsink or use a buck converter.</Warning>}
      </div>
    </LabPanel>
  );
}

export function Lm317Lab() {
  const [r1, setR1] = useState(240);
  const [r2, setR2] = useState(390);
  const vout = 1.25 * (1 + r2 / r1) + 50e-6 * r2;
  return (
    <LabPanel title="Program the LM317" mode="calculated" note="V_out = 1.25 V × (1 + R2/R1) + I_ADJ·R2 with typical I_ADJ = 50 µA. Input must be at least ~3 V above V_out.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="l-r1" label="R1 (OUT–ADJ)" value={r1} min={100} max={1000} step={10} onChange={setR1} format={(v) => formatSI(v, "Ω")} />
        <Slider id="l-r2" label="R2 (ADJ–GND)" value={r2} min={0} max={10_000} step={10} onChange={setR2} format={(v) => formatSI(v, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="V_out" value={formatSI(vout, "V")} tone="cyan" />
        <Readout label="Min V_in" value={formatSI(vout + 3, "V")} />
        <Readout label="Current in R1" value={formatSI(1.25 / r1, "A")} tone={1.25 / r1 < 0.0035 ? "warn" : "emerald"} />
      </div>
      {1.25 / r1 < 0.0035 && <div className="mt-2"><Warning>R1 current is below the ≈3.5 mA minimum load; with no load the output may rise.</Warning></div>}
    </LabPanel>
  );
}

const GATES = {
  NAND: (a: boolean, b: boolean) => !(a && b),
  AND: (a: boolean, b: boolean) => a && b,
  OR: (a: boolean, b: boolean) => a || b,
  NOR: (a: boolean, b: boolean) => !(a || b),
  XOR: (a: boolean, b: boolean) => a !== b,
};

export function LogicLab() {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const [gate, setGate] = useState<keyof typeof GATES>("NAND");
  const y = GATES[gate](a, b);
  const nandBuilds = [
    { name: "NOT A", expr: "NAND(A, A)", value: GATES.NAND(a, a) },
    { name: "A AND B", expr: "NOT(NAND(A, B))", value: !GATES.NAND(a, b) },
    { name: "A OR B", expr: "NAND(NOT A, NOT B)", value: GATES.NAND(!a, !b) },
  ];
  const toggle = (label: string, v: boolean, set: (x: boolean) => void) => (
    <button onClick={() => set(!v)} aria-pressed={v} className={`flex h-14 w-20 flex-col items-center justify-center rounded-xl border-2 font-mono ${v ? "border-emerald-ohm bg-emerald-ohm/15 text-emerald-ohm" : "border-line bg-navy-900 text-muted"}`}>
      <span className="text-xs">{label}</span>
      <span className="text-lg font-bold">{v ? 1 : 0}</span>
    </button>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <LabPanel title="Toggle the inputs" mode="calculated" note="Boolean logic is exact: these outputs are what a real 74HC gate produces for valid logic levels.">
        <Select id="g-type" label="Gate" value={gate} onChange={setGate} options={Object.keys(GATES).map((g) => ({ value: g as keyof typeof GATES, label: g }))} />
        <div className="mt-4 flex items-center justify-center gap-4">
          <div className="flex flex-col gap-2">
            {toggle("A", a, setA)}
            {toggle("B", b, setB)}
          </div>
          <div className="rounded-xl border border-cyan-ohm/40 px-5 py-6 font-mono text-cyan-ohm">{gate}</div>
          <div className={`flex h-16 w-16 items-center justify-center rounded-full border-2 font-mono text-xl font-bold ${y ? "border-emerald-ohm bg-emerald-ohm/20 text-emerald-ohm shadow-[0_0_24px_#10b981]" : "border-line text-muted"}`}>{y ? 1 : 0}</div>
        </div>
        <table className="mx-auto mt-4 font-mono text-sm">
          <thead><tr className="text-muted"><th className="px-3">A</th><th className="px-3">B</th><th className="px-3">Y</th></tr></thead>
          <tbody>
            {[[false, false], [false, true], [true, false], [true, true]].map(([x, z]) => (
              <tr key={`${x}${z}`} className={x === a && z === b ? "text-cyan-ohm" : "text-ink"}>
                <td className="px-3 text-center">{+x}</td><td className="px-3 text-center">{+z}</td><td className="px-3 text-center">{+GATES[gate](x, z)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </LabPanel>
      <LabPanel title="NAND is universal" mode="calculated">
        <ul className="space-y-3">
          {nandBuilds.map((n) => (
            <li key={n.name} className="flex items-center justify-between rounded-lg border border-line bg-navy-950/60 px-3 py-2">
              <span><span className="font-semibold text-ink">{n.name}</span> <span className="font-mono text-xs text-muted">= {n.expr}</span></span>
              <span className={`font-mono text-lg ${n.value ? "text-emerald-ohm" : "text-muted"}`}>{+n.value}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">One 74HC00 package (four NAND gates) can build any of these. Try them all in the Logic Gate Challenge game.</p>
      </LabPanel>
    </div>
  );
}

export function Lm35Lab() {
  const [t, setT] = useState(25);
  const v = t * 0.01;
  return (
    <LabPanel title="Temperature to voltage to ADC counts" mode="calculated" note="10.0 mV/°C transfer function from the datasheet. ADC counts use ideal references.">
      <Slider id="lm35-t" label="Temperature" value={t} min={2} max={150} step={0.5} onChange={setT} format={(x) => `${x.toFixed(1)} °C`} />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Readout label="V_OUT" value={formatSI(v, "V")} tone="cyan" />
        <Readout label="Arduino (10-bit, 5 V)" value={String(Math.round((v / 5) * 1023))} />
        <Readout label="Resolution there" value="0.49 °C/step" />
        <Readout label="ESP32 (12-bit, ~3.3 V)" value={String(Math.round((v / 3.3) * 4095))} />
      </div>
      <div className="mt-4 h-4 overflow-hidden rounded-full bg-navy-800">
        <div className="h-full bg-gradient-to-r from-cyan-ohm via-warn to-danger" style={{ width: `${(t / 150) * 100}%` }} />
      </div>
      <p className="mt-3 text-sm text-muted">Tip: amplify by 5 with an LM358 (G = 1 + 40k/10k) to use more of the ADC range and get ≈0.1 °C steps.</p>
    </LabPanel>
  );
}

export function LdrLab() {
  const [lux, setLux] = useState(10);
  const [rFixed, setRFixed] = useState(10_000);
  // Approximate power-law fit for a GL5528-class LDR: R ≈ R10 × (lux/10)^(−γ), R10 = 15 kΩ, γ ≈ 0.7
  const rLdr = Math.min(1e6, 15_000 * Math.pow(Math.max(lux, 0.01) / 10, -0.7));
  const vout = (5 * rFixed) / (rLdr + rFixed);
  return (
    <LabPanel title="Light level in a voltage divider" mode="calculated" note="LDR resistance uses an approximate power-law fit (R₁₀ = 15 kΩ, γ ≈ 0.7) consistent with the GL5528 class; individual parts vary widely.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="ldr-l" label="Illuminance" value={lux} min={0.1} max={1000} step={0.1} onChange={setLux} format={(x) => `${x.toFixed(1)} lux`} />
        <Slider id="ldr-r" label="Fixed resistor (bottom)" value={rFixed} min={1000} max={100_000} step={1000} onChange={setRFixed} format={(x) => formatSI(x, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="LDR resistance" value={formatSI(rLdr, "Ω")} />
        <Readout label="Divider output" value={formatSI(vout, "V")} tone="cyan" />
        <Readout label="Night light" value={vout < 1.5 ? "ON (dark)" : "OFF"} tone={vout < 1.5 ? "warn" : "emerald"} />
      </div>
      <p className="mt-3 text-xs text-muted">Typical light: moonlight ≈ 0.1 lux, room ≈ 100–300 lux, overcast day ≈ 1000 lux.</p>
    </LabPanel>
  );
}

export function McuPinsLab() {
  const [board, setBoard] = useState<"uno" | "esp32">("uno");
  const [r, setR] = useState(220);
  const vpin = board === "uno" ? 5 : 3.3;
  const limit = board === "uno" ? 0.02 : 0.02;
  const vf = 2.0;
  const i = Math.max(0, (vpin - vf) / r);
  return (
    <LabPanel title="Can this pin drive an LED directly?" mode="calculated" note="Ideal pin output (ignores output-driver resistance, which slightly lowers real current). Recommended per-pin current: 20 mA for the ATmega328P; the ESP32 default drive strength supports ~20 mA (check the datasheet's drive-capability table).">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select id="mcu-b" label="Board" value={board} onChange={setBoard} options={[{ value: "uno", label: "Arduino Uno (5 V I/O)" }, { value: "esp32", label: "ESP32 (3.3 V I/O)" }]} />
        <Slider id="mcu-r" label="Series resistor" value={r} min={47} max={2200} step={1} onChange={setR} format={(x) => formatSI(x, "Ω")} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Pin HIGH" value={`${vpin} V`} />
        <Readout label="LED current" value={formatSI(i, "A")} tone={i > limit ? "danger" : "emerald"} />
        <Readout label="Of recommended max" value={`${Math.round((i / limit) * 100)}%`} />
      </div>
      <div className="mt-3">{i > limit ? <Warning tone="danger">Too much current for the pin. Increase the resistor or use a transistor driver.</Warning> : <Warning tone="ok">Safe for direct drive.</Warning>}</div>
    </LabPanel>
  );
}

export function RelayLab() {
  const [beta, setBeta] = useState(100);
  const [vpin, setVpin] = useState(5);
  const icoil = 5 / 70;
  const ibNeeded = (icoil / beta) * 5; // 5x overdrive to guarantee saturation
  const rb = (vpin - 0.7) / ibNeeded;
  return (
    <LabPanel title="Design a relay driver" mode="calculated" note="Coil current = 5 V / 70 Ω. Base resistor sized with a 5× overdrive factor over the minimum β to guarantee saturation.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="rl-b" label="Transistor minimum β (h_FE)" value={beta} min={30} max={300} step={5} onChange={setBeta} format={(x) => `${x}`} />
        <Slider id="rl-v" label="Control pin voltage" value={vpin} min={3.3} max={5} step={0.1} onChange={setVpin} format={(x) => `${x.toFixed(1)} V`} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Coil current" value={formatSI(icoil, "A")} />
        <Readout label="Base current" value={formatSI(ibNeeded, "A")} tone="cyan" />
        <Readout label="R_B (≤)" value={formatSI(rb, "Ω")} tone="emerald" />
      </div>
      <p className="mt-3 text-sm text-muted">Always fit a 1N4007 across the coil (cathode to +5 V). Without it, switch-off produces a spike of tens to hundreds of volts that can destroy the transistor.</p>
    </LabPanel>
  );
}

export function UltrasonicLab() {
  const [d, setD] = useState(100);
  const [temp, setTemp] = useState(25);
  const v = 331.3 + 0.606 * temp;
  const t = (2 * d) / 100 / v;
  return (
    <LabPanel title="Echo timing" mode="calculated" note="Speed of sound v ≈ 331.3 + 0.606·T m/s. ECHO pulse width = round-trip time.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="us-d" label="Distance to object" value={d} min={2} max={400} step={1} onChange={setD} format={(x) => `${x} cm`} />
        <Slider id="us-t" label="Air temperature" value={temp} min={0} max={45} step={1} onChange={setTemp} format={(x) => `${x} °C`} />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Readout label="Speed of sound" value={`${v.toFixed(1)} m/s`} />
        <Readout label="ECHO pulse" value={formatSI(t, "s")} tone="cyan" />
        <Readout label="Error if 20 °C assumed" value={`${(((331.3 + 0.606 * 20) / v - 1) * d).toFixed(1)} cm`} tone="warn" />
      </div>
      <svg viewBox="0 0 400 60" className="mt-4 w-full" aria-hidden>
        <rect x="4" y="18" width="24" height="24" rx="4" fill="#22d3ee" />
        <rect x={Math.min(380, 30 + d * 0.88)} y="8" width="10" height="44" fill="#94a3c4" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${40 + k * 12} 18 Q${46 + k * 12} 30 ${40 + k * 12} 42`} stroke="#5eead4" fill="none" opacity={0.8 - k * 0.2} />
        ))}
      </svg>
    </LabPanel>
  );
}

export function DhtLab() {
  const [rh, setRh] = useState(65.2);
  const [t, setT] = useState(-3.5);
  const hRaw = Math.round(rh * 10);
  const tRaw = Math.round(Math.abs(t) * 10) | (t < 0 ? 0x8000 : 0);
  const bytes = [hRaw >> 8, hRaw & 0xff, tRaw >> 8, tRaw & 0xff];
  const checksum = bytes.reduce((a, b) => a + b, 0) & 0xff;
  const all = [...bytes, checksum];
  return (
    <LabPanel title="Decode the 40-bit DHT22 frame" mode="calculated" note="Frame format per the AM2302 datasheet: 16-bit RH×10, 16-bit T×10 (bit 15 = sign), 8-bit checksum = low byte of the sum of the four data bytes.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider id="dht-h" label="Relative humidity" value={rh} min={0} max={99.9} step={0.1} onChange={setRh} format={(x) => `${x.toFixed(1)} %RH`} />
        <Slider id="dht-t" label="Temperature" value={t} min={-40} max={80} step={0.1} onChange={setT} format={(x) => `${x.toFixed(1)} °C`} />
      </div>
      <div className="mt-4 grid grid-cols-5 gap-1 font-mono text-[10px] sm:text-xs">
        {all.map((b, i) => (
          <div key={i} className={`rounded border p-1.5 text-center ${i === 4 ? "border-emerald-ohm/50 text-emerald-ohm" : i < 2 ? "border-cyan-ohm/40 text-cyan-ohm" : "border-warn/40 text-warn"}`}>
            <div className="break-all">{b.toString(2).padStart(8, "0")}</div>
            <div className="mt-1 text-muted">{["RH high", "RH low", "T high", "T low", "checksum"][i]}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">Each bit is a ~50 µs LOW followed by a HIGH of ~26–28 µs (0) or ~70 µs (1).</p>
    </LabPanel>
  );
}
