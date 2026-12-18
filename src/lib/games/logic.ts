import type { Difficulty } from "./catalog";
import { pick, type Rng } from "./rng";

export const GATE_TYPES = ["AND", "OR", "NAND", "NOR", "XOR", "XNOR"] as const;
export type Gate = (typeof GATE_TYPES)[number];

export function evalGate(g: Gate, x: boolean, y: boolean): boolean {
  switch (g) {
    case "AND":
      return x && y;
    case "OR":
      return x || y;
    case "NAND":
      return !(x && y);
    case "NOR":
      return !(x || y);
    case "XOR":
      return x !== y;
    case "XNOR":
      return x === y;
  }
}

/**
 * Topologies:
 *  easy   Y = G1(A, B)
 *  medium Y = G2(G1(A, B), C)
 *  hard   Y = G3(G1(A, B), G2(B, C))
 */
export const LOGIC_LAYOUT: Record<Difficulty, { inputs: string[]; slots: number; expression: string }> = {
  easy: { inputs: ["A", "B"], slots: 1, expression: "Y = G1(A, B)" },
  medium: { inputs: ["A", "B", "C"], slots: 2, expression: "Y = G2(G1(A, B), C)" },
  hard: { inputs: ["A", "B", "C"], slots: 3, expression: "Y = G3(G1(A, B), G2(B, C))" },
};

export function evaluateNetwork(difficulty: Difficulty, gates: Gate[], inputs: boolean[]): boolean {
  const [A, B, C] = inputs;
  if (difficulty === "easy") return evalGate(gates[0], A, B);
  if (difficulty === "medium") return evalGate(gates[1], evalGate(gates[0], A, B), C);
  return evalGate(gates[2], evalGate(gates[0], A, B), evalGate(gates[1], B, C));
}

export function inputRows(n: number): boolean[][] {
  return Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, b) => Boolean((i >> (n - 1 - b)) & 1)));
}

export function truthTable(difficulty: Difficulty, gates: Gate[]): boolean[] {
  return inputRows(LOGIC_LAYOUT[difficulty].inputs.length).map((row) => evaluateNetwork(difficulty, gates, row));
}

export interface LogicPuzzle {
  difficulty: Difficulty;
  target: boolean[];
  hidden: Gate[];
}

export function makeLogicPuzzle(rng: Rng, difficulty: Difficulty): LogicPuzzle {
  const slots = LOGIC_LAYOUT[difficulty].slots;
  for (;;) {
    const hidden = Array.from({ length: slots }, () => pick(rng, GATE_TYPES));
    const target = truthTable(difficulty, hidden);
    // Skip constant outputs; they don't teach anything.
    if (target.some((v) => v) && target.some((v) => !v)) return { difficulty, target, hidden };
  }
}

export const tablesMatch = (a: boolean[], b: boolean[]) => a.length === b.length && a.every((v, i) => v === b[i]);
