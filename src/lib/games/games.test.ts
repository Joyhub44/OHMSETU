import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng";
import { SCENARIOS, readPoint, simulateFault, symptom } from "./fault";
import { equivalent, makeResistancePuzzle, scoreAttempt, TOPOLOGIES } from "./resistance";
import { makeLogicPuzzle, tablesMatch, truthTable } from "./logic";
import { makeColorQuestion } from "./colorcode";
import { decodeBands } from "@/lib/resistor";
import { makeDeck } from "./symbols";
import { DIFFICULTIES, dailyChallenge } from "./catalog";

describe("Circuit Rescue scenarios", () => {
  for (const sc of SCENARIOS) {
    it(`${sc.id}: healthy circuit converges and looks normal`, () => {
      const res = simulateFault(sc, null);
      expect(res.ok && res.converged).toBe(true);
      if (sc.ledId) expect(symptom(sc, res)).toBe("The LED looks normal.");
    });
    it(`${sc.id}: every fault converges and is distinguishable from every other fault`, () => {
      const readings = sc.faults.map((f) => {
        const res = simulateFault(sc, f);
        expect(res.ok && res.converged, f.id).toBe(true);
        return { id: f.id, values: sc.testPoints.map((tp) => readPoint(sc, f, tp).value), sym: symptom(sc, res) };
      });
      const healthy = simulateFault(sc, null);
      const hv = sc.testPoints.map((tp) => readPoint(sc, null, tp).value);
      expect(healthy.converged).toBe(true);
      const differs = (a: number[], b: number[]) =>
        a.some((v, i) => {
          const d = Math.abs(v - b[i]);
          const scale = Math.max(Math.abs(v), Math.abs(b[i]));
          return sc.testPoints[i].node === "I" ? d > 1e-4 && d / scale > 0.2 : d > 0.1;
        });
      for (const r of readings) expect(differs(r.values, hv), `${r.id} vs healthy`).toBe(true);
      for (let i = 0; i < readings.length; i++)
        for (let j = i + 1; j < readings.length; j++) expect(differs(readings[i].values, readings[j].values), `${readings[i].id} vs ${readings[j].id}`).toBe(true);
    });
  }
});

describe("Resistance Challenge", () => {
  it("hidden solution always matches the target within 1%", () => {
    const rng = mulberry32(42);
    for (const d of DIFFICULTIES)
      for (let i = 0; i < 200; i++) {
        const p = makeResistancePuzzle(rng, d);
        const eq = equivalent(p.solution.topology, p.solution.values);
        expect(Math.abs(eq - p.target) / p.target).toBeLessThan(0.01);
        expect(p.tray.length).toBeGreaterThanOrEqual(TOPOLOGIES[p.solution.topology].slots);
      }
  });
  it("scores exact hits fully and misses at zero", () => {
    expect(scoreAttempt(1000, 1005).points).toBe(200);
    expect(scoreAttempt(1000, 2000).points).toBe(0);
    expect(scoreAttempt(1000, 1100).points).toBeGreaterThan(0);
  });
});

describe("Logic Gate Challenge", () => {
  it("hidden gates reproduce the non-constant target", () => {
    const rng = mulberry32(7);
    for (const d of DIFFICULTIES)
      for (let i = 0; i < 100; i++) {
        const p = makeLogicPuzzle(rng, d);
        expect(tablesMatch(truthTable(d, p.hidden), p.target)).toBe(true);
        expect(new Set(p.target).size).toBe(2);
      }
  });
  it("XOR truth table is correct", () => {
    expect(truthTable("easy", ["XOR"])).toEqual([false, true, true, false]);
  });
});

describe("Color Code Sprint", () => {
  it("bands decode to the answer, which is among unique options", () => {
    const rng = mulberry32(3);
    for (const d of DIFFICULTIES)
      for (let i = 0; i < 300; i++) {
        const q = makeColorQuestion(rng, d);
        expect(decodeBands(q.bands).ohms).toBeCloseTo(q.answer, 6);
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.options.length).toBe(4);
      }
  });
});

describe("Symbol Match & daily", () => {
  it("deck has matched pairs", () => {
    const deck = makeDeck(mulberry32(1), "medium");
    expect(deck.length).toBe(16);
    const counts = new Map<string, number>();
    deck.forEach((c) => counts.set(c.pair, (counts.get(c.pair) ?? 0) + 1));
    expect([...counts.values()].every((n) => n === 2)).toBe(true);
  });
  it("daily challenge is deterministic for a date", () => {
    const a = dailyChallenge(new Date(2026, 11, 18));
    const b = dailyChallenge(new Date(2026, 11, 18, 23, 0));
    expect(a.game.id).toBe(b.game.id);
    expect(a.seed).toBe(b.seed);
  });
});
