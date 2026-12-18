import { hashString, todayKey } from "./rng";

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
export const DIFFICULTY_MULT: Record<Difficulty, number> = { easy: 1, medium: 1.5, hard: 2 };

export interface GameInfo {
  id: string;
  title: string;
  tagline: string;
  skill: string;
  description: string;
  howToPlay: string[];
  minutes: string;
}

export const GAMES: GameInfo[] = [
  {
    id: "circuit-rescue",
    title: "Circuit Rescue",
    tagline: "A real circuit is broken. Probe it and name the fault.",
    skill: "Troubleshooting and measurement",
    description:
      "Each round hides one fault (open resistor, short, reversed LED, wrong value, dead transistor…) inside a working circuit. Every probe reading comes from the OHMSETU circuit solver running the faulty circuit, so you diagnose exactly as you would with a multimeter on a real board.",
    howToPlay: [
      "Read the symptom and study the schematic.",
      "Spend probes to measure test-point voltages or the supply current. Fewer probes score more.",
      "Choose the fault you believe explains every reading.",
    ],
    minutes: "3–5",
  },
  {
    id: "resistance-challenge",
    title: "Resistance Challenge",
    tagline: "Hit a target resistance with the parts in your tray.",
    skill: "Series and parallel networks",
    description:
      "You get a target value and a tray of standard E12 resistors. Pick a network shape, assign resistors and get as close as you can. A combination that hits the target exactly (within 1%) always exists.",
    howToPlay: ["Choose a topology (series, parallel or mixed).", "Assign a resistor from the tray to each position.", "Submit: the closer your equivalent resistance, the more points."],
    minutes: "3–4",
  },
  {
    id: "logic-gates",
    title: "Logic Gate Challenge",
    tagline: "Pick the gates that reproduce a target truth table.",
    skill: "Boolean logic",
    description:
      "A target truth table is generated from a hidden gate network. Choose a gate type for each slot until your network's live truth table matches. Any correct solution counts, not just the hidden one.",
    howToPlay: ["Study the target output column.", "Pick gate types for each slot and watch your truth table update.", "Submit when every row matches."],
    minutes: "2–4",
  },
  {
    id: "color-code-sprint",
    title: "Color Code Sprint",
    tagline: "Read resistor bands against the clock.",
    skill: "IEC 60062 resistor colour code",
    description:
      "Sixty seconds, as many resistors as you can decode. Streaks multiply your points. Hard mode uses 5-band precision resistors.",
    howToPlay: ["Read the bands left to right (tolerance band is the spaced one on the right).", "Pick the matching value.", "Keep a streak going for bonus points."],
    minutes: "1",
  },
  {
    id: "symbol-match",
    title: "Symbol Memory Match",
    tagline: "Pair schematic symbols with their names.",
    skill: "Schematic literacy",
    description: "Flip cards to match each schematic symbol with its component name. Fewer moves and less time earn a higher score.",
    howToPlay: ["Flip two cards per move.", "A symbol and its matching name stay face up.", "Clear the board in as few moves as possible."],
    minutes: "2–3",
  },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);

/** Today's daily challenge: same game, difficulty and puzzle seed for every player on this calendar day. */
export function dailyChallenge(d = new Date()) {
  const key = todayKey(d);
  const h = hashString("ohmsetu-daily-" + key);
  const game = GAMES[h % GAMES.length];
  return { key, game, difficulty: "medium" as Difficulty, seed: h };
}

export const DAILY_BONUS_XP = 50;
