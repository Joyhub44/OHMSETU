import { solveCircuit, type SimElement, type SolveResult } from "@/lib/sim/solver";
import { BJT_MODELS, ledModel } from "@/lib/sim/models";
import type { Difficulty } from "./catalog";
import { pick, type Rng } from "./rng";

/**
 * Circuit Rescue: every reading the player sees is produced by running the
 * faulty netlist through the MNA solver. Nothing is scripted or randomised.
 */

export interface TestPoint {
  id: string;
  label: string;
  /** Node to measure against ground, or "I" for supply current. */
  node: string;
}

export interface Fault {
  id: string;
  label: string;
  explanation: string;
  apply: (els: SimElement[]) => SimElement[];
}

export interface Scenario {
  id: string;
  title: string;
  brief: string;
  supplyId: string;
  ledId?: string;
  healthy: () => SimElement[];
  testPoints: TestPoint[];
  faults: Fault[];
  minDifficulty: Difficulty;
}

const setR = (id: string, R: number) => (els: SimElement[]) => els.map((e) => (e.id === id && e.kind === "R" ? { ...e, R } : e));
const remove = (id: string) => (els: SimElement[]) => els.filter((e) => e.id !== id);
const reverseDiode = (id: string) => (els: SimElement[]) => els.map((e) => (e.id === id && e.kind === "D" ? { ...e, a: e.k, k: e.a } : e));

const RED = ledModel("red");

export const SCENARIOS: Scenario[] = [
  {
    id: "led-indicator",
    title: "Power indicator LED",
    brief: "A 5 V supply feeds a red LED through a 330 Ω resistor. It should glow at about 9 mA, but the builder says it does not work properly.",
    supplyId: "V1",
    ledId: "D1",
    minDifficulty: "easy",
    healthy: () => [
      { kind: "V", id: "V1", p: "vcc", n: "0", V: 5 },
      { kind: "R", id: "R1", a: "vcc", b: "a", R: 330 },
      { kind: "D", id: "D1", a: "a", k: "0", model: RED },
    ],
    testPoints: [
      { id: "TP1", label: "TP1 · supply rail", node: "vcc" },
      { id: "TP2", label: "TP2 · LED anode", node: "a" },
      { id: "I", label: "Supply current", node: "I" },
    ],
    faults: [
      { id: "r1-open", label: "R1 is open (cracked or not soldered)", explanation: "No current path: the LED anode is pulled to 0 V and the supply current drops to zero.", apply: setR("R1", 1e9) },
      { id: "r1-short", label: "R1 is shorted (solder bridge)", explanation: "Nothing limits the current: the LED anode sits at the full 5 V and the supply delivers far more than the LED's 30 mA rating.", apply: setR("R1", 0.01) },
      { id: "led-reversed", label: "LED inserted backwards", explanation: "The LED is reverse-biased, so almost no current flows and its anode pin sits near the supply voltage.", apply: reverseDiode("D1") },
      { id: "r1-wrong", label: "R1 is 33 kΩ instead of 330 Ω", explanation: "Current is limited to about 0.1 mA: the LED is barely on, its forward voltage drops and the supply current is tiny.", apply: setR("R1", 33_000) },
      { id: "supply-dead", label: "Supply is not connected", explanation: "The rail itself reads 0 V, so nothing downstream can work.", apply: (els) => els.map((e) => (e.id === "V1" && e.kind === "V" ? { ...e, V: 0 } : e)) },
    ],
  },
  {
    id: "divider",
    title: "Sensor reference divider",
    brief: "A 9 V rail feeds a 10 kΩ / 4.7 kΩ divider that should give about 2.88 V to an ADC input. The ADC reading is wrong.",
    supplyId: "V1",
    minDifficulty: "easy",
    healthy: () => [
      { kind: "V", id: "V1", p: "top", n: "0", V: 9 },
      { kind: "R", id: "R1", a: "top", b: "mid", R: 10_000 },
      { kind: "R", id: "R2", a: "mid", b: "0", R: 4_700 },
    ],
    testPoints: [
      { id: "TP1", label: "TP1 · 9 V rail", node: "top" },
      { id: "TP2", label: "TP2 · divider output", node: "mid" },
      { id: "I", label: "Supply current", node: "I" },
    ],
    faults: [
      { id: "r1-open", label: "R1 (top) is open", explanation: "The output is only connected to ground through R2, so it reads 0 V and no current flows.", apply: setR("R1", 1e9) },
      { id: "r2-short", label: "R2 (bottom) is shorted", explanation: "The output is tied to ground, but current still flows through R1: about 0.9 mA. Only the current tells this apart from R1 open.", apply: setR("R2", 0.01) },
      { id: "r2-open", label: "R2 (bottom) is open", explanation: "Nothing pulls the output down, so it rises to the full 9 V with no current.", apply: setR("R2", 1e9) },
      { id: "r1-short", label: "R1 (top) is shorted", explanation: "The output is tied to the rail (9 V) and R2 alone draws about 1.9 mA.", apply: setR("R1", 0.01) },
      { id: "r2-wrong", label: "R2 is 47 kΩ instead of 4.7 kΩ", explanation: "Wrong multiplier band: the output rises to about 7.4 V.", apply: setR("R2", 47_000) },
    ],
  },
  {
    id: "transistor-switch",
    title: "Transistor LED driver",
    brief: "A switch drives a BC547B through a 10 kΩ base resistor. The transistor should sink about 9 mA through a red LED and 330 Ω resistor. With the switch closed, the LED is not right.",
    supplyId: "V1",
    ledId: "D1",
    minDifficulty: "medium",
    healthy: () => [
      { kind: "V", id: "V1", p: "vcc", n: "0", V: 5 },
      { kind: "R", id: "RB", a: "vcc", b: "b", R: 10_000 },
      { kind: "R", id: "RC", a: "vcc", b: "la", R: 330 },
      { kind: "D", id: "D1", a: "la", k: "c", model: RED },
      { kind: "NPN", id: "Q1", c: "c", b: "b", e: "0", model: BJT_MODELS["BC547B"].model },
    ],
    testPoints: [
      { id: "TP1", label: "TP1 · base", node: "b" },
      { id: "TP2", label: "TP2 · LED anode", node: "la" },
      { id: "TP3", label: "TP3 · collector", node: "c" },
      { id: "I", label: "Supply current", node: "I" },
    ],
    faults: [
      { id: "rb-open", label: "Base resistor RB is open", explanation: "No base current: the base reads ~0 V, the transistor is off and no LED current flows.", apply: setR("RB", 1e9) },
      { id: "rc-open", label: "Collector resistor RC is open", explanation: "The base is driven (≈0.65 V) but the LED branch has no supply, so the anode and collector both sit near 0 V.", apply: setR("RC", 1e9) },
      { id: "q-missing", label: "Transistor not inserted / dead", explanation: "With no base-emitter junction, the base floats up to the supply rail and nothing sinks LED current.", apply: remove("Q1") },
      { id: "rb-wrong", label: "RB is 1 MΩ instead of 10 kΩ", explanation: "Base current is only ~4 µA, so the transistor is not saturated: the LED is dim and the collector sits well above 0.2 V.", apply: setR("RB", 1_000_000) },
      { id: "led-reversed", label: "LED inserted backwards", explanation: "The transistor is on (collector near 0 V) but the reversed LED blocks current, so nearly the full supply appears across it.", apply: reverseDiode("D1") },
    ],
  },
];

export interface RescueRound {
  scenario: Scenario;
  fault: Fault;
  options: Fault[];
}

const ORDER: Difficulty[] = ["easy", "medium", "hard"];

export function makeRescueRound(rng: Rng, difficulty: Difficulty, avoidScenario?: string): RescueRound {
  const allowed = SCENARIOS.filter((s) => ORDER.indexOf(s.minDifficulty) <= ORDER.indexOf(difficulty));
  const pool = allowed.length > 1 ? allowed.filter((s) => s.id !== avoidScenario) : allowed;
  const scenario = pick(rng, pool);
  const fault = pick(rng, scenario.faults);
  return { scenario, fault, options: scenario.faults };
}

export interface Reading {
  value: number;
  unit: "V" | "A";
}

export function simulateFault(scenario: Scenario, fault: Fault | null): SolveResult {
  const els = fault ? fault.apply(scenario.healthy()) : scenario.healthy();
  return solveCircuit(els);
}

/** Input resistance of the virtual multimeter on its voltage range (typical handheld DMM). */
export const DMM_INPUT_RESISTANCE = 10e6;

/**
 * Take a reading the way a real meter would. Voltage probes re-solve the circuit with the
 * meter's 10 MΩ input resistance connected, so floating nodes read near 0 V like they do on
 * the bench. The supply current is read from the series ammeter (ideal).
 */
export function readPoint(scenario: Scenario, fault: Fault | null, tp: TestPoint): Reading {
  const els = fault ? fault.apply(scenario.healthy()) : scenario.healthy();
  if (tp.node === "I") {
    const res = solveCircuit(els);
    return { value: res.elements[scenario.supplyId]?.current ?? 0, unit: "A" };
  }
  const res = solveCircuit([...els, { kind: "R", id: "__DMM", a: tp.node, b: "0", R: DMM_INPUT_RESISTANCE }]);
  return { value: res.nodeVoltages[tp.node] ?? 0, unit: "V" };
}

/** Observable symptom derived from the simulated LED current (what you would see on the bench). */
export function symptom(scenario: Scenario, res: SolveResult): string {
  if (!scenario.ledId) return "The downstream ADC reports a value that does not match the design.";
  // Only forward current produces light; reverse leakage or breakdown current does not.
  const i = Math.max(0, res.elements[scenario.ledId]?.current ?? 0);
  if (i > 0.06) return "The LED flashed very brightly and the resistor area is getting hot. Power was removed quickly.";
  if (i > 0.003) return "The LED looks normal.";
  if (i > 0.0001) return "The LED is very dim, barely visible in a bright room.";
  return "The LED is completely dark.";
}

export const PROBES_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 4, medium: 3, hard: 3 };
export const ROUNDS = 3;
export const rescuePoints = (probesUsed: number) => Math.max(80, 300 - probesUsed * 40);
