import type { SymbolKey } from "@/data/types";
import type { Difficulty } from "./catalog";
import { shuffle, type Rng } from "./rng";

export const SYMBOL_NAMES: { key: SymbolKey; name: string }[] = [
  { key: "resistor", name: "Resistor" },
  { key: "potentiometer", name: "Potentiometer" },
  { key: "capacitor", name: "Capacitor" },
  { key: "capacitor-polarized", name: "Polarised capacitor" },
  { key: "inductor", name: "Inductor" },
  { key: "diode", name: "Diode" },
  { key: "zener", name: "Zener diode" },
  { key: "led", name: "LED" },
  { key: "npn", name: "NPN transistor" },
  { key: "nmos", name: "N-channel MOSFET" },
  { key: "opamp", name: "Op-amp" },
  { key: "nand", name: "NAND gate" },
  { key: "ldr", name: "Light-dependent resistor" },
  { key: "switch", name: "Switch" },
];

export interface MemoryCard {
  id: string;
  pair: SymbolKey;
  face: "symbol" | "name";
  label: string;
}

const PAIRS: Record<Difficulty, number> = { easy: 6, medium: 8, hard: 10 };

export function makeDeck(rng: Rng, difficulty: Difficulty): MemoryCard[] {
  const chosen = shuffle(rng, SYMBOL_NAMES).slice(0, PAIRS[difficulty]);
  const cards = chosen.flatMap((s) => [
    { id: `${s.key}-s`, pair: s.key, face: "symbol" as const, label: s.name },
    { id: `${s.key}-n`, pair: s.key, face: "name" as const, label: s.name },
  ]);
  return shuffle(rng, cards);
}

export function memoryScore(pairs: number, moves: number, seconds: number, mult: number): number {
  const base = pairs * 120 - Math.max(0, moves - pairs) * 25 - seconds * 3;
  return Math.max(50, Math.round(base * mult));
}
