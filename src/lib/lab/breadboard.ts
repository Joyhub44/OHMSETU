/**
 * Virtual breadboard model: holes, connectivity strips, parts and netlist generation.
 *
 * Connectivity follows a standard solderless breadboard:
 *  - Columns 1..30. In each column, holes a–e form one strip and f–j another.
 *  - Four power rails run the full length: top + (tp), top − (tn), bottom + (bp), bottom − (bn).
 *  - The bench DC supply connects to the top rails: + → tp, − → tn. tn is circuit ground.
 */

import type { SimElement } from "@/lib/sim/solver";
import { BJT_MODELS, DIODE_MODELS, ledModel } from "@/lib/sim/models";

export const COLS = 30;
export const MAIN_ROWS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"] as const;
export const RAIL_ROWS = ["tp", "tn", "bp", "bn"] as const;
export type RowKey = (typeof MAIN_ROWS)[number] | (typeof RAIL_ROWS)[number];

export type PartType = "resistor" | "led" | "diode" | "zener" | "capacitor" | "switch" | "npn" | "wire";

export interface Part {
  id: string;
  type: PartType;
  /** Hole ids. Order: resistor/capacitor/switch/wire [1,2]; LED/diode/zener [anode, cathode]; capacitor [+, −]; npn [C, B, E] */
  pins: string[];
  props: {
    resistance?: number;
    capacitance?: number;
    color?: string;
    closed?: boolean;
    wireColor?: string;
  };
}

export interface CircuitDoc {
  version: 1;
  name: string;
  supplyVoltage: number;
  supplyOn: boolean;
  parts: Part[];
  probes?: { red: string | null; black: string | null };
}

export const PIN_COUNT: Record<PartType, number> = {
  resistor: 2,
  led: 2,
  diode: 2,
  zener: 2,
  capacitor: 2,
  switch: 2,
  npn: 3,
  wire: 2,
};

export const PART_LABEL: Record<PartType, string> = {
  resistor: "Resistor",
  led: "LED",
  diode: "Diode (1N4148)",
  zener: "Zener 5.1 V",
  capacitor: "Capacitor",
  switch: "Push button",
  npn: "NPN (2N2222A)",
  wire: "Jumper wire",
};

export const PIN_NAMES: Record<PartType, string[]> = {
  resistor: ["lead 1", "lead 2"],
  led: ["anode (+)", "cathode (−)"],
  diode: ["anode", "cathode (band)"],
  zener: ["anode", "cathode (band)"],
  capacitor: ["+ lead", "− lead"],
  switch: ["pin 1", "pin 2"],
  npn: ["collector", "base", "emitter"],
  wire: ["end 1", "end 2"],
};

const HOLE_RE = /^(tp|tn|bp|bn|[a-j])(\d{1,2})$/;

export function parseHole(hole: string): { row: RowKey; col: number } | null {
  const m = hole.match(HOLE_RE);
  if (!m) return null;
  const col = Number(m[2]);
  if (col < 1 || col > COLS) return null;
  return { row: m[1] as RowKey, col };
}

/** Name of the breadboard strip a hole belongs to (before wires are considered). */
export function stripOf(hole: string): string {
  const p = parseHole(hole);
  if (!p) throw new Error(`Invalid hole ${hole}`);
  switch (p.row) {
    case "tp":
      return "TP";
    case "tn":
      return "TN";
    case "bp":
      return "BP";
    case "bn":
      return "BN";
    default:
      return "abcde".includes(p.row) ? `L${p.col}` : `U${p.col}`;
  }
}

class UnionFind {
  parent = new Map<string, string>();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let r = x;
    while (this.parent.get(r) !== r) r = this.parent.get(r)!;
    let c = x;
    while (this.parent.get(c) !== r) {
      const n = this.parent.get(c)!;
      this.parent.set(c, r);
      c = n;
    }
    return r;
  }
  union(a: string, b: string) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    // Keep TN (ground) as representative when possible
    if (rb === "TN") this.parent.set(ra, rb);
    else this.parent.set(rb, ra);
  }
}

export interface Netlist {
  elements: SimElement[];
  /** Map breadboard strip → solver node name ("0" = ground) */
  netOfStrip: (strip: string) => string;
  netOfHole: (hole: string) => string;
  warnings: string[];
  /** Elements that belong to user parts (excludes the supply) */
  partIds: string[];
}

export const SUPPLY_ID = "SUPPLY";

export function buildNetlist(doc: Pick<CircuitDoc, "parts" | "supplyVoltage" | "supplyOn">): Netlist {
  const uf = new UnionFind();
  const warnings: string[] = [];
  for (const p of doc.parts) if (p.type === "wire") uf.union(stripOf(p.pins[0]), stripOf(p.pins[1]));
  const ground = uf.find("TN");
  const netOfStrip = (strip: string) => {
    const r = uf.find(strip);
    return r === ground ? "0" : r;
  };
  const netOfHole = (hole: string) => netOfStrip(stripOf(hole));

  const elements: SimElement[] = [];
  if (doc.supplyOn) {
    const p = netOfStrip("TP");
    if (p === "0") warnings.push("The + and − rails are wired together: the supply is short-circuited.");
    elements.push({ kind: "V", id: SUPPLY_ID, p, n: "0", V: doc.supplyVoltage });
  }
  const partIds: string[] = [];
  for (const part of doc.parts) {
    if (part.type === "wire") continue;
    const nets = part.pins.map(netOfHole);
    partIds.push(part.id);
    if (part.type !== "npn" && nets[0] === nets[1]) {
      warnings.push(`${part.id}: both leads are in the same connected strip, so it is short-circuited and does nothing.`);
    }
    switch (part.type) {
      case "resistor":
        elements.push({ kind: "R", id: part.id, a: nets[0], b: nets[1], R: part.props.resistance ?? 1000 });
        break;
      case "led":
        elements.push({ kind: "D", id: part.id, a: nets[0], k: nets[1], model: ledModel(part.props.color ?? "red") });
        break;
      case "diode":
        elements.push({ kind: "D", id: part.id, a: nets[0], k: nets[1], model: DIODE_MODELS["1N4148"].model });
        break;
      case "zener":
        elements.push({ kind: "D", id: part.id, a: nets[0], k: nets[1], model: DIODE_MODELS.ZENER_5V1.model });
        break;
      case "capacitor":
        elements.push({ kind: "C", id: part.id, a: nets[0], b: nets[1], C: part.props.capacitance ?? 100e-6 });
        break;
      case "switch":
        elements.push({ kind: "SW", id: part.id, a: nets[0], b: nets[1], closed: Boolean(part.props.closed) });
        break;
      case "npn":
        elements.push({ kind: "NPN", id: part.id, c: nets[0], b: nets[1], e: nets[2], model: BJT_MODELS["2N2222A"].model });
        break;
    }
  }
  return { elements, netOfStrip, netOfHole, warnings, partIds };
}

/** Holes occupied by part legs */
export function occupiedHoles(parts: Part[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of parts) for (const h of p.pins) m.set(h, p.id);
  return m;
}

export function nextId(parts: Part[], type: PartType): string {
  const prefix = { resistor: "R", led: "LED", diode: "D", zener: "DZ", capacitor: "C", switch: "SW", npn: "Q", wire: "W" }[type];
  let n = 1;
  const ids = new Set(parts.map((p) => p.id));
  while (ids.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

/** SPICE-style netlist text for export and learning */
export function toSpice(doc: CircuitDoc): string {
  const nl = buildNetlist(doc);
  const lines = [`* ${doc.name} — exported from OHMSETU Virtual Lab`];
  for (const e of nl.elements) {
    switch (e.kind) {
      case "V":
        lines.push(`V${e.id} ${e.p} ${e.n} DC ${e.V}`);
        break;
      case "R":
        lines.push(`R${e.id} ${e.a} ${e.b} ${e.R}`);
        break;
      case "C":
        lines.push(`C${e.id} ${e.a} ${e.b} ${e.C}`);
        break;
      case "D":
        lines.push(`D${e.id} ${e.a} ${e.k} DMOD_${e.id}`);
        lines.push(`.model DMOD_${e.id} D(IS=${e.model.Is.toExponential(3)} N=${e.model.n} RS=${e.model.Rs}${e.model.Bv ? ` BV=${e.model.Bv}` : ""})`);
        break;
      case "SW":
        lines.push(`* switch ${e.id} ${e.closed ? "closed" : "open"}`);
        if (e.closed) lines.push(`R${e.id} ${e.a} ${e.b} 1m`);
        break;
      case "NPN":
        lines.push(`Q${e.id} ${e.c} ${e.b} ${e.e} QMOD`);
        lines.push(`.model QMOD NPN(IS=${e.model.Is.toExponential(3)} BF=${e.model.betaF} BR=${e.model.betaR})`);
        break;
    }
  }
  lines.push(".op", ".end");
  return lines.join("\n");
}

const W = (id: string, a: string, b: string, wireColor = "#22d3ee"): Part => ({ id, type: "wire", pins: [a, b], props: { wireColor } });

export const PRESETS: Record<string, { title: string; description: string; doc: CircuitDoc }> = {
  "led-basic": {
    title: "LED with current-limiting resistor",
    description: "5 V → 220 Ω → red LED → ground. Try changing the resistor or reversing the LED.",
    doc: {
      version: 1,
      name: "LED with 220 Ω",
      supplyVoltage: 5,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp5", "a5"], props: { resistance: 220 } },
        { id: "LED1", type: "led", pins: ["c5", "c9"], props: { color: "red" } },
        W("W1", "a9", "tn9", "#64748b"),
      ],
      probes: { red: "e5", black: "e9" },
    },
  },
  divider: {
    title: "Voltage divider",
    description: "10 kΩ over 4.7 kΩ from 12 V. The multimeter measures the output.",
    doc: {
      version: 1,
      name: "Voltage divider",
      supplyVoltage: 12,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp5", "a5"], props: { resistance: 10_000 } },
        { id: "R2", type: "resistor", pins: ["c5", "c10"], props: { resistance: 4_700 } },
        W("W1", "a10", "tn10", "#64748b"),
      ],
      probes: { red: "e5", black: "tn20" },
    },
  },
  "series-parallel": {
    title: "Series and parallel resistors",
    description: "R1 in series with R2 ∥ R3. Probe each node and check Kirchhoff's laws.",
    doc: {
      version: 1,
      name: "Series-parallel network",
      supplyVoltage: 9,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp4", "a4"], props: { resistance: 100 } },
        { id: "R2", type: "resistor", pins: ["c4", "c10"], props: { resistance: 220 } },
        { id: "R3", type: "resistor", pins: ["d4", "d10"], props: { resistance: 330 } },
        W("W1", "a10", "tn10", "#64748b"),
      ],
      probes: { red: "e4", black: "tn20" },
    },
  },
  "rc-charge": {
    title: "RC charging (τ = 1 s)",
    description: "10 kΩ charging 100 µF from 5 V. Press Run to start the transient simulation and watch the oscilloscope.",
    doc: {
      version: 1,
      name: "RC charging",
      supplyVoltage: 5,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp5", "a5"], props: { resistance: 10_000 } },
        { id: "C1", type: "capacitor", pins: ["c5", "c9"], props: { capacitance: 100e-6 } },
        W("W1", "a9", "tn9", "#64748b"),
      ],
      probes: { red: "e5", black: "tn20" },
    },
  },
  "transistor-switch": {
    title: "Transistor switch",
    description: "Hold the push button: a small base current through 10 kΩ switches the LED's collector current.",
    doc: {
      version: 1,
      name: "NPN LED switch",
      supplyVoltage: 5,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp6", "a6"], props: { resistance: 330 } },
        { id: "LED1", type: "led", pins: ["c6", "c10"], props: { color: "green" } },
        { id: "Q1", type: "npn", pins: ["e10", "e12", "e14"], props: {} },
        W("W1", "a14", "tn14", "#64748b"),
        { id: "SW1", type: "switch", pins: ["tp18", "a18"], props: { closed: false } },
        { id: "R2", type: "resistor", pins: ["c18", "c12"], props: { resistance: 10_000 } },
        { id: "R3", type: "resistor", pins: ["d12", "tn13"], props: { resistance: 100_000 } },
      ],
      probes: { red: "b10", black: "tn24" },
    },
  },
  "switch-led": {
    title: "Push button and LED",
    description: "Hold the button (click it with the Select tool) to light the LED.",
    doc: {
      version: 1,
      name: "Push to light",
      supplyVoltage: 5,
      supplyOn: true,
      parts: [
        { id: "SW1", type: "switch", pins: ["tp5", "a5"], props: { closed: false } },
        { id: "R1", type: "resistor", pins: ["c5", "c9"], props: { resistance: 220 } },
        { id: "LED1", type: "led", pins: ["e9", "e13"], props: { color: "yellow" } },
        W("W1", "a13", "tn13", "#64748b"),
      ],
      probes: { red: "b9", black: "tn20" },
    },
  },
  "diode-forward": {
    title: "Diode forward voltage",
    description: "A 1N4148 forward-biased through 470 Ω. Measure the ~0.7 V drop.",
    doc: {
      version: 1,
      name: "Diode forward bias",
      supplyVoltage: 5,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp5", "a5"], props: { resistance: 470 } },
        { id: "D1", type: "diode", pins: ["c5", "c9"], props: {} },
        W("W1", "a9", "tn9", "#64748b"),
      ],
      probes: { red: "e5", black: "e9" },
    },
  },
  "zener-reg": {
    title: "Zener regulator",
    description: "12 V → 150 Ω → 5.1 V Zener with a 1 kΩ load.",
    doc: {
      version: 1,
      name: "Zener shunt regulator",
      supplyVoltage: 12,
      supplyOn: true,
      parts: [
        { id: "R1", type: "resistor", pins: ["tp5", "a5"], props: { resistance: 150 } },
        { id: "DZ1", type: "zener", pins: ["c9", "c5"], props: {} },
        W("W1", "a9", "tn9", "#64748b"),
        { id: "R2", type: "resistor", pins: ["d5", "d12"], props: { resistance: 1000 } },
        W("W2", "a12", "tn12", "#64748b"),
      ],
      probes: { red: "e5", black: "tn20" },
    },
  },
};

export const emptyDoc = (): CircuitDoc => ({ version: 1, name: "Untitled circuit", supplyVoltage: 5, supplyOn: true, parts: [], probes: { red: null, black: null } });

/** Validate an imported/shared circuit document (defensive: user-supplied JSON). */
export function validateDoc(input: unknown): CircuitDoc | null {
  if (!input || typeof input !== "object") return null;
  const d = input as Record<string, unknown>;
  if (!Array.isArray(d.parts) || d.parts.length > 200) return null;
  const types: PartType[] = ["resistor", "led", "diode", "zener", "capacitor", "switch", "npn", "wire"];
  const parts: Part[] = [];
  for (const raw of d.parts) {
    if (!raw || typeof raw !== "object") return null;
    const p = raw as Record<string, unknown>;
    if (typeof p.id !== "string" || !/^[A-Z]{1,3}\d{1,3}$/.test(p.id)) return null;
    if (!types.includes(p.type as PartType)) return null;
    const type = p.type as PartType;
    if (!Array.isArray(p.pins) || p.pins.length !== PIN_COUNT[type] || !p.pins.every((h) => typeof h === "string" && parseHole(h))) return null;
    const props = (p.props && typeof p.props === "object" ? p.props : {}) as Record<string, unknown>;
    const num = (v: unknown, min: number, max: number) => (typeof v === "number" && v >= min && v <= max ? v : undefined);
    parts.push({
      id: p.id,
      type,
      pins: p.pins as string[],
      props: {
        resistance: num(props.resistance, 1, 1e7),
        capacitance: num(props.capacitance, 1e-12, 1),
        color: typeof props.color === "string" && ["red", "yellow", "green", "blue", "white"].includes(props.color) ? props.color : undefined,
        closed: typeof props.closed === "boolean" ? props.closed : undefined,
        wireColor: typeof props.wireColor === "string" && /^#[0-9a-f]{6}$/i.test(props.wireColor) ? props.wireColor : undefined,
      },
    });
  }
  const v = typeof d.supplyVoltage === "number" && d.supplyVoltage >= 0 && d.supplyVoltage <= 30 ? d.supplyVoltage : 5;
  const probes = d.probes as { red?: unknown; black?: unknown } | undefined;
  const probe = (h: unknown) => (typeof h === "string" && parseHole(h) ? h : null);
  return {
    version: 1,
    name: typeof d.name === "string" ? d.name.slice(0, 80) : "Imported circuit",
    supplyVoltage: v,
    supplyOn: d.supplyOn !== false,
    parts,
    probes: { red: probe(probes?.red), black: probe(probes?.black) },
  };
}
