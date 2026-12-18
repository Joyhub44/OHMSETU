import { E12, parallel, series } from "@/lib/resistor";
import type { Difficulty } from "./catalog";
import { pick, shuffle, type Rng } from "./rng";

/** Network shapes. Positions are filled in order a, b, c. */
export const TOPOLOGIES = {
  single: { label: "Single resistor", slots: 1, formula: "R = a" },
  series2: { label: "Two in series", slots: 2, formula: "R = a + b" },
  parallel2: { label: "Two in parallel", slots: 2, formula: "R = a ‖ b" },
  series3: { label: "Three in series", slots: 3, formula: "R = a + b + c" },
  parallel3: { label: "Three in parallel", slots: 3, formula: "R = a ‖ b ‖ c" },
  seriesParallel: { label: "a + (b ‖ c)", slots: 3, formula: "R = a + (b ‖ c)" },
  parallelSeries: { label: "(a + b) ‖ c", slots: 3, formula: "R = (a + b) ‖ c" },
} as const;

export type TopologyKey = keyof typeof TOPOLOGIES;

export function equivalent(topo: TopologyKey, r: number[]): number {
  const [a, b, c] = r;
  switch (topo) {
    case "single":
      return a;
    case "series2":
      return series([a, b]);
    case "parallel2":
      return parallel([a, b]);
    case "series3":
      return series([a, b, c]);
    case "parallel3":
      return parallel([a, b, c]);
    case "seriesParallel":
      return a + parallel([b, c]);
    case "parallelSeries":
      return parallel([a + b, c]);
  }
}

export interface ResistancePuzzle {
  target: number;
  tray: number[];
  solution: { topology: TopologyKey; values: number[] };
}

const TOPO_BY_DIFF: Record<Difficulty, TopologyKey[]> = {
  easy: ["series2", "parallel2"],
  medium: ["series2", "parallel2", "series3", "seriesParallel"],
  hard: ["seriesParallel", "parallelSeries", "parallel3"],
};

const e12Values = (decades: number[]) => decades.flatMap((d) => E12.map((v) => Number((v * d).toPrecision(3))));

/** Build a solvable puzzle: draw a hidden solution, compute its value, then pad the tray with decoys. */
export function makeResistancePuzzle(rng: Rng, difficulty: Difficulty): ResistancePuzzle {
  const pool = e12Values(difficulty === "easy" ? [100, 1000] : [100, 1000, 10000]);
  const topology = pick(rng, TOPO_BY_DIFF[difficulty]);
  const slots = TOPOLOGIES[topology].slots;
  let values: number[] = [];
  let target = 0;
  for (let tries = 0; tries < 50; tries++) {
    values = Array.from({ length: slots }, () => pick(rng, pool));
    target = Number(equivalent(topology, values).toPrecision(4));
    // Reject targets that a single standard part already matches (that would make the puzzle trivial).
    const trivial = pool.some((p) => Math.abs(p - target) / target < 0.01);
    if (!trivial && target >= 20 && target <= 200_000) break;
  }
  const decoyCount = difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5;
  const decoys = Array.from({ length: decoyCount }, () => pick(rng, pool));
  return { target, tray: shuffle(rng, [...values, ...decoys]), solution: { topology, values } };
}

/** Points for an attempt: full marks within 1 %, falling linearly to zero at 25 % error. */
export function scoreAttempt(target: number, actual: number): { errorPct: number; points: number } {
  const errorPct = (Math.abs(actual - target) / target) * 100;
  if (!Number.isFinite(errorPct)) return { errorPct: Infinity, points: 0 };
  if (errorPct <= 1) return { errorPct, points: 200 };
  if (errorPct >= 25) return { errorPct, points: 0 };
  return { errorPct, points: Math.round(150 * (1 - (errorPct - 1) / 24)) };
}
