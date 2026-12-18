import { describe, expect, it } from "vitest";
import { PRESETS, buildNetlist, stripOf, toSpice, validateDoc } from "./breadboard";
import { solveCircuit } from "@/lib/sim/solver";

describe("breadboard connectivity", () => {
  it("maps holes to strips", () => {
    expect(stripOf("a5")).toBe("L5");
    expect(stripOf("e5")).toBe("L5");
    expect(stripOf("f5")).toBe("U5");
    expect(stripOf("tn12")).toBe("TN");
  });

  it("wires merge strips and TN is ground", () => {
    const nl = buildNetlist(PRESETS["led-basic"].doc);
    expect(nl.netOfHole("a9")).toBe("0");
    expect(nl.netOfHole("tn1")).toBe("0");
    expect(nl.netOfHole("c5")).toBe("L5");
  });

  it("warns when both legs share a strip", () => {
    const nl = buildNetlist({
      supplyOn: true,
      supplyVoltage: 5,
      parts: [{ id: "R1", type: "resistor", pins: ["a3", "e3"], props: { resistance: 100 } }],
    });
    expect(nl.warnings[0]).toMatch(/short-circuited/);
  });

  it("detects a shorted supply", () => {
    const nl = buildNetlist({ supplyOn: true, supplyVoltage: 5, parts: [{ id: "W1", type: "wire", pins: ["tp1", "tn1"], props: {} }] });
    const r = solveCircuit(nl.elements);
    expect(r.ok).toBe(false);
  });
});

describe("presets simulate correctly", () => {
  it("LED preset gives ~13.9 mA", () => {
    const nl = buildNetlist(PRESETS["led-basic"].doc);
    const r = solveCircuit(nl.elements);
    expect(r.ok).toBe(true);
    expect(r.elements.LED1.current).toBeGreaterThan(0.012);
    expect(r.elements.LED1.current).toBeLessThan(0.015);
  });

  it("divider preset gives 12 × 4.7/14.7 V", () => {
    const nl = buildNetlist(PRESETS.divider.doc);
    const r = solveCircuit(nl.elements);
    expect(r.nodeVoltages[nl.netOfHole("e5")]).toBeCloseTo((12 * 4.7) / 14.7, 4);
  });

  it("transistor switch: LED off when released, on when pressed", () => {
    const doc = structuredClone(PRESETS["transistor-switch"].doc);
    const off = solveCircuit(buildNetlist(doc).elements);
    expect(off.elements.LED1.current).toBeLessThan(1e-5);
    doc.parts.find((p) => p.id === "SW1")!.props.closed = true;
    const on = solveCircuit(buildNetlist(doc).elements);
    expect(on.elements.LED1.current).toBeGreaterThan(0.004);
  });

  it("every preset solves", () => {
    for (const [key, p] of Object.entries(PRESETS)) {
      const r = solveCircuit(buildNetlist(p.doc).elements, { dt: 1e-3 });
      expect(r.ok, key).toBe(true);
    }
  });

  it("exports SPICE", () => {
    expect(toSpice(PRESETS["led-basic"].doc)).toMatch(/RR1 L5 0|RR1 .* 220/);
  });
});

describe("import validation", () => {
  it("accepts a preset", () => {
    expect(validateDoc(JSON.parse(JSON.stringify(PRESETS.divider.doc)))).not.toBeNull();
  });
  it("rejects malformed parts", () => {
    expect(validateDoc({ parts: [{ id: "<script>", type: "resistor", pins: ["a1", "a2"] }] })).toBeNull();
    expect(validateDoc({ parts: [{ id: "R1", type: "resistor", pins: ["z99", "a2"] }] })).toBeNull();
  });
});
