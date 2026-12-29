import { describe, expect, it } from "vitest";
import { read, type Bench } from "./engine";
import { MISSIONS, getMission, missionsIn, type Mission, type MissionInfo } from "./missions";
import { RETURN_DAYS, districtOpen, dueMissions, emptyTown, mergeTown, missionOpen, recordRepair, variantFor, type Outcome } from "./town";

const VARIANTS = [0, 1, 2, 3, 4, 5, 6, 7];
const test = (m: Mission, s: Bench) => {
  const r = read(m.circuit, m.tray, s);
  expect(r.raw.ok).toBe(true);
  return m.check(r, s);
};

/** Tries every reachable bench state, breadth first, and returns the shortest number of changes to solve it. */
function solve(m: Mission, depth: number): number | null {
  const all = { on: true, seen: [...m.probes.map((p) => p.id), ...m.tray.map((t) => t.id)] };
  let layer: Bench[] = [{ ...m.start, ...all }];
  for (let d = 0; d <= depth; d++) {
    if (layer.some((s) => test(m, s).kind === "good")) return d;
    layer = layer.flatMap((s) => m.tray.map((t) => m.pick(s, t.id)));
  }
  return null;
}

describe("Roshanpur missions", () => {
  for (const info of MISSIONS)
    for (const v of VARIANTS)
      it(`${info.id} v${v} starts broken and can be solved`, () => {
        const m = info.make(v);
        expect(test(m, { ...m.start, on: true }).kind).not.toBe("good");
        expect(solve(m, info.blackout ? 3 : 1)).toBe(info.blackout ? 3 : 1);
        expect(m.predict.opts[m.predict.ans]).toBeTruthy();
        expect(new Set(m.tray.map((t) => t.id)).size).toBe(m.tray.length);
        expect(m.probes.some((p) => p.id === m.start.probe)).toBe(true);
      });

  const reading = (id: string, v: number, change: Partial<Bench> = {}) => {
    const m = (getMission(id) as MissionInfo).make(v);
    return read(m.circuit, m.tray, { ...m.start, on: true, ...change });
  };

  it("predictions match what the solver says", () => {
    expect(reading("torch", 0).at("l")).toBeCloseTo(0, 2);
    expect(Math.abs(reading("torch", 1).at("l"))).toBeCloseTo(1.5, 2);
    expect(reading("gate-lamp", 0).ma("load")).toBeCloseTo(50, 1);
    expect(reading("books", 0).ma("load")).toBeLessThan(12);
    expect(reading("clocks", 0).ma("load")).toBeCloseTo(10, 0);
    for (const id of ["chai", "books", "clocks"])
      for (const v of VARIANTS.slice(1)) {
        const m = (getMission(id) as MissionInfo).make(v);
        const i = reading(id, v).ma("load");
        expect(m.predict.ans).toBe(i < 12 ? 0 : 2);
        if (m.predict.ans === 2) expect(i).toBeGreaterThan(20);
      }
  });

  it("market signs give the hand-calculated currents", () => {
    expect(reading("chai", 0, { fitted: { gap: "470" } }).ma("load")).toBeCloseTo(14.9, 1);
    expect(reading("books", 0, { fitted: { gap: "220" } }).ma("load")).toBeCloseTo(18.2, 1);
    expect(reading("clocks", 0, { fitted: { gap: "680" } }).ma("load")).toBeCloseTo(14.7, 1);
  });

  it("the sum on screen agrees with the meter to 0.1 mA for every solved sign", () => {
    for (const info of missionsIn("market"))
      for (const v of VARIANTS) {
        const m = info.make(v);
        const load = m.circuit.parts.find((p) => p.id === "load")!;
        const volts = m.circuit.parts.find((p) => p.id === "batt")!.volts! - load.vf!;
        for (const t of m.tray) {
          const i = read(m.circuit, m.tray, m.pick({ ...m.start, on: true }, t.id)).ma("load");
          if (i >= 12 && i <= 20) expect(Math.abs(i - (volts / t.ohms!) * 1000)).toBeLessThan(0.1);
        }
      }
  });

  it("a broken return wire shows the full voltage on one side and none on the other", () => {
    const r = reading("doorbell", 0);
    expect(r.at("b2")).toBeCloseTo(9, 1);
    expect(r.ma("load")).toBeCloseTo(0, 3);
  });

  it("the missing piece needs every conductor, not just one", () => {
    const m = (getMission("missing-piece") as MissionInfo).make(0);
    const s = { ...m.start, on: true, fitted: { gap: "key" } };
    expect(test(m, s).kind).toBe("part");
    expect(test(m, { ...s, seen: ["key", "spoon", "coin"] }).kind).toBe("good");
  });
});

describe("Roshanpur town", () => {
  const now = new Date("2026-12-30T06:00:00Z");
  const later = (d: number) => new Date(now.getTime() + d * 86_400_000);
  const ok: Outcome = { tries: 1, hints: 0, predicted: true, result: "x" };
  const door = getMission("doorbell") as MissionInfo;

  it("opens missions in order, with the blackout always available", () => {
    const home = missionsIn("home");
    expect(home.filter((m) => missionOpen(emptyTown(), m)).map((m) => m.id)).toEqual(["doorbell", "staircase"]);
    expect(districtOpen(emptyTown(), "market")).toBe(false);
    const t = recordRepair(emptyTown(), getMission("staircase") as MissionInfo, ok, now);
    expect(districtOpen(t, "market")).toBe(true);
    expect(home.every((m) => missionOpen(t, m))).toBe(true);
    expect(districtOpen(t, "school")).toBe(false);
  });

  it("brings faults back after 1, 3, 7 and 21 days, then retires them", () => {
    let t = recordRepair(emptyTown(), door, ok, now);
    let day = 0;
    for (const gap of RETURN_DAYS) {
      expect(dueMissions(t, later(day + gap - 0.1))).toEqual([]);
      day += gap;
      expect(dueMissions(t, later(day))).toEqual([door]);
      t = recordRepair(t, door, ok, later(day));
    }
    expect(t.repairs.doorbell.due).toBeNull();
    expect(variantFor(t, door)).toBe(5);
  });

  it("repeats a missed fault the next day, and practice does not move the schedule", () => {
    const first = recordRepair(emptyTown(), door, ok, now);
    expect(recordRepair(first, door, ok, later(0.5)).repairs.doorbell.due).toBe(first.repairs.doorbell.due);
    const missed = recordRepair(first, door, { ...ok, hints: 2 }, later(1));
    expect(missed.repairs.doorbell).toMatchObject({ level: 0, due: later(2).toISOString() });
  });

  it("merges two devices without losing repairs", () => {
    const a = recordRepair(emptyTown(), door, ok, now);
    const b = recordRepair(emptyTown(), getMission("chai") as MissionInfo, ok, now);
    expect(Object.keys(mergeTown(a, b)!.repairs).sort()).toEqual(["chai", "doorbell"]);
    expect(mergeTown(undefined, b)).toEqual(b);
  });
});
