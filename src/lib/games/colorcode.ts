import { E12, E24, encodeBands } from "@/lib/resistor";
import type { Difficulty } from "./catalog";
import { pick, shuffle, type Rng } from "./rng";

export interface ColorQuestion {
  bands: string[];
  answer: number;
  options: number[];
}

const DECADES: Record<Difficulty, number[]> = { easy: [10, 100, 1000], medium: [1, 10, 100, 1000, 10000], hard: [1, 10, 100, 1000, 10000, 100000] };

export function makeColorQuestion(rng: Rng, difficulty: Difficulty): ColorQuestion {
  const series = difficulty === "easy" ? E12 : E24;
  const decade = pick(rng, DECADES[difficulty]);
  const answer = Number((pick(rng, series) * decade).toPrecision(3));
  const bands = encodeBands(answer, difficulty === "hard" ? 3 : 2, difficulty === "hard" ? 1 : 5)!;
  // Distractors: same digits, wrong multiplier (the most common real mistake), plus a neighbouring value.
  const opts = new Set<number>([answer]);
  const near = [answer * 10, answer / 10, Number((pick(rng, series) * decade).toPrecision(3)), answer * 100];
  for (const v of shuffle(rng, near)) {
    if (opts.size >= 4) break;
    const n = Number(v.toPrecision(3));
    if (n >= 1 && n <= 1e7) opts.add(n);
  }
  while (opts.size < 4) opts.add(Number((pick(rng, series) * pick(rng, DECADES.hard)).toPrecision(3)));
  return { bands, answer, options: shuffle(rng, [...opts]) };
}

export const SPRINT_SECONDS = 60;
export const pointsForCorrect = (streak: number) => 100 + Math.min(streak, 10) * 20;
