import { THERMAL_VOLTAGE, solveCircuit, type DiodeModel, type SimElement, type SolveResult } from "@/lib/sim/solver";
import { fitIs } from "@/lib/sim/models";

/**
 * Roshanpur circuit engine: turns a drawn mission circuit plus the learner's
 * changes into a netlist for the OHMSETU solver. No physics lives here.
 */

export type Pt = [number, number];

export interface Part {
  id: string;
  kind: "battery" | "cell" | "switch" | "slot" | "lamp" | "bell" | "sign";
  x: number;
  y: number;
  /** Node at the + side (sources), or where current normally enters */
  a: string;
  b: string;
  volts?: number;
  ohms?: number;
  /** Fixed working voltage of an LED sign */
  vf?: number;
  /** Current for full brightness (mA) */
  full?: number;
  text?: string;
  color?: string;
  /** Tapping the part picks this tray item */
  pick?: string;
}

export interface Wire {
  id: string;
  pts: Pt[];
  /** Element whose current this wire carries; drawn along pts when positive */
  via: string;
  /** Wires with nodes are real elements that can be broken */
  a?: string;
  b?: string;
}

export interface TrayItem {
  id: string;
  label: string;
  icon: "resistor" | "thing" | "wire" | "turn" | "battery";
  /** Resistance when fitted in a slot. Infinity = insulator */
  ohms?: number;
  volts?: number;
}

export interface Circuit {
  parts: Part[];
  wires: Wire[];
}

export interface Bench {
  on: boolean;
  burnt: boolean;
  /** Part id → fitted tray item id */
  fitted: Record<string, string>;
  flipped: string[];
  broken: string[];
  /** Readings and items already tried, for missions that ask for several */
  seen: string[];
  probe: string;
}

const LOADS = ["lamp", "bell", "sign"];
const WIRE_OHMS = 0.01;

/**
 * An LED sign that holds close to its rated voltage, so learners can check the
 * arithmetic by hand. The steepest curve the solver handles without its
 * exponent limit, which keeps the drop within a few hundredths of a volt.
 */
export const signModel = (vf: number): DiodeModel => {
  const n = vf / (75 * THERMAL_VOLTAGE);
  return { Is: fitIs(vf, 0.015, n, 0), n, Rs: 0 };
};

export function netlist(c: Circuit, tray: TrayItem[], s: Bench): SimElement[] {
  const out: SimElement[] = [];
  const item = (id: string) => tray.find((t) => t.id === s.fitted[id]);
  for (const p of c.parts) {
    const { id, a, b } = p;
    if (LOADS.includes(p.kind) && s.burnt) continue;
    switch (p.kind) {
      case "battery":
      case "cell": {
        const flip = s.flipped.includes(id);
        out.push({ kind: "V", id, p: flip ? b : a, n: flip ? a : b, V: item(id)?.volts ?? p.volts ?? 0 });
        break;
      }
      case "switch":
        out.push({ kind: "SW", id, a, b, closed: s.on });
        break;
      case "slot": {
        const ohms = item(id)?.ohms;
        if (ohms !== undefined && Number.isFinite(ohms)) out.push({ kind: "R", id, a, b, R: ohms });
        break;
      }
      case "sign":
        out.push({ kind: "D", id, a, k: b, model: signModel(p.vf ?? 2) });
        break;
      default:
        out.push({ kind: "R", id, a, b, R: p.ohms ?? 1 });
    }
  }
  for (const w of c.wires) {
    if (w.a && w.b && !s.broken.includes(w.id)) out.push({ kind: "R", id: w.id, a: w.a, b: w.b, R: WIRE_OHMS });
  }
  return out;
}

export interface Reading {
  raw: SolveResult;
  /** Current through an element in mA (0 when it is missing or open) */
  ma: (id: string) => number;
  /** Voltage across an element */
  across: (id: string) => number;
  /** Voltage at a node, measured from the battery's minus side */
  at: (node: string) => number;
}

export function read(c: Circuit, tray: TrayItem[], s: Bench): Reading {
  const raw = solveCircuit(netlist(c, tray, s));
  const at = (n: string) => raw.nodeVoltages[n] ?? 0;
  return {
    raw,
    at,
    ma: (id) => (raw.elements[id]?.current ?? 0) * 1000,
    across: (id) => {
      const p = c.parts.find((x) => x.id === id);
      return p ? at(p.a) - at(p.b) : 0;
    },
  };
}

/** Avoids "-0.0" and hides solver leakage below a tenth of a unit. */
const tidy = (v: number) => (Math.abs(v) < 0.05 ? 0 : v);
export const fmtMa = (ma: number) => `${tidy(ma).toFixed(Math.abs(ma) >= 99.5 ? 0 : 1)} mA`;
export const fmtV = (v: number) => `${tidy(v).toFixed(1)} V`;
export const fmtOhm = (r: number) => (r >= 1000 ? `${r / 1000} kΩ` : `${r} Ω`);
