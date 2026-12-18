import { describe, expect, it } from "vitest";
import { solveCircuit, solveLinear, type SimElement } from "./solver";
import { BJT_MODELS, DIODE_MODELS, ledModel } from "./models";

describe("solveLinear", () => {
  it("solves a 2x2 system", () => {
    expect(solveLinear([[2, 1], [1, 3]], [3, 5])).toEqual([0.8, 1.4].map((v) => expect.closeTo(v, 10)) as never);
  });
  it("detects singular matrices", () => {
    expect(solveLinear([[1, 1], [1, 1]], [1, 2])).toBeNull();
  });
});

describe("linear circuits", () => {
  it("obeys Ohm's law", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
      { kind: "R", id: "R1", a: "a", b: "0", R: 1000 },
    ]);
    expect(r.ok).toBe(true);
    expect(r.elements.R1.current).toBeCloseTo(0.005, 9);
    expect(r.elements.V1.current).toBeCloseTo(0.005, 9);
    expect(r.elements.V1.power).toBeCloseTo(-0.025, 9);
  });

  it("solves a voltage divider", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "in", n: "0", V: 12 },
      { kind: "R", id: "R1", a: "in", b: "out", R: 10_000 },
      { kind: "R", id: "R2", a: "out", b: "0", R: 4_700 },
    ]);
    expect(r.nodeVoltages.out).toBeCloseTo((12 * 4700) / 14700, 6);
  });

  it("combines parallel resistors", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 10 },
      { kind: "R", id: "R1", a: "a", b: "0", R: 100 },
      { kind: "R", id: "R2", a: "a", b: "0", R: 100 },
    ]);
    expect(r.elements.V1.current).toBeCloseTo(0.2, 9);
  });

  it("reports a shorted source", () => {
    const r = solveCircuit([{ kind: "V", id: "V1", p: "a", n: "a", V: 5 }]);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/Short circuit/);
  });

  it("open switch blocks current, closed switch conducts", () => {
    const build = (closed: boolean): SimElement[] => [
      { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
      { kind: "SW", id: "S1", a: "a", b: "b", closed },
      { kind: "R", id: "R1", a: "b", b: "0", R: 500 },
    ];
    expect(Math.abs(solveCircuit(build(false)).elements.R1.current)).toBeLessThan(1e-9);
    expect(solveCircuit(build(true)).elements.R1.current).toBeCloseTo(0.01, 5);
  });
});

describe("LED circuits", () => {
  it("5 V + 220 Ω + red LED gives ~13.6 mA with ~2 V across the LED", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
      { kind: "R", id: "R1", a: "a", b: "b", R: 220 },
      { kind: "D", id: "D1", a: "b", k: "0", model: ledModel("red") },
    ]);
    expect(r.ok).toBe(true);
    const i = r.elements.D1.current;
    expect(i).toBeGreaterThan(0.012);
    expect(i).toBeLessThan(0.0145);
    expect(r.elements.D1.voltage).toBeGreaterThan(1.85);
    expect(r.elements.D1.voltage).toBeLessThan(2.05);
    // KCL: resistor current equals LED current
    expect(r.elements.R1.current).toBeCloseTo(i, 6);
  });

  it("reverse-biased LED conducts essentially nothing", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 3 },
      { kind: "R", id: "R1", a: "a", b: "b", R: 220 },
      { kind: "D", id: "D1", a: "0", k: "b", model: ledModel("red") },
    ]);
    expect(Math.abs(r.elements.D1.current)).toBeLessThan(1e-6);
  });

  it("increasing resistance decreases LED current monotonically", () => {
    const currents = [100, 220, 470, 1000, 4700].map(
      (R) =>
        solveCircuit([
          { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
          { kind: "R", id: "R1", a: "a", b: "b", R },
          { kind: "D", id: "D1", a: "b", k: "0", model: ledModel("red") },
        ]).elements.D1.current,
    );
    for (let i = 1; i < currents.length; i++) expect(currents[i]).toBeLessThan(currents[i - 1]);
  });
});

describe("diodes", () => {
  it("1N4148 forward drop at ~10 mA is around 0.7 V", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 10 },
      { kind: "R", id: "R1", a: "a", b: "b", R: 930 },
      { kind: "D", id: "D1", a: "b", k: "0", model: DIODE_MODELS["1N4148"].model },
    ]);
    expect(r.elements.D1.voltage).toBeGreaterThan(0.6);
    expect(r.elements.D1.voltage).toBeLessThan(0.8);
  });

  it("zener regulates near 5.1 V", () => {
    const r = solveCircuit([
      { kind: "V", id: "V1", p: "a", n: "0", V: 12 },
      { kind: "R", id: "R1", a: "a", b: "z", R: 150 },
      { kind: "D", id: "D1", a: "0", k: "z", model: DIODE_MODELS.ZENER_5V1.model },
    ]);
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages.z).toBeGreaterThan(4.9);
    expect(r.nodeVoltages.z).toBeLessThan(5.4);
  });
});

describe("BJT switch", () => {
  const circuit = (vin: number): SimElement[] => [
    { kind: "V", id: "VCC", p: "vcc", n: "0", V: 5 },
    { kind: "V", id: "VIN", p: "in", n: "0", V: vin },
    { kind: "R", id: "RB", a: "in", b: "b", R: 10_000 },
    { kind: "R", id: "RC", a: "vcc", b: "c", R: 1_000 },
    { kind: "NPN", id: "Q1", c: "c", b: "b", e: "0", model: BJT_MODELS["2N2222A"].model },
  ];

  it("is off with 0 V at the base", () => {
    const r = solveCircuit(circuit(0));
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages.c).toBeCloseTo(5, 3);
  });

  it("saturates with 5 V at the base", () => {
    const r = solveCircuit(circuit(5));
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages.c).toBeLessThan(0.3);
    expect(r.elements.Q1.extra?.vbe).toBeGreaterThan(0.55);
    expect(r.elements.Q1.extra?.vbe).toBeLessThan(0.8);
  });

  it("is in the active region with small base drive (Ic ≈ β·Ib)", () => {
    const c = circuit(1);
    c[3] = { kind: "R", id: "RC", a: "vcc", b: "c", R: 100 };
    c[2] = { kind: "R", id: "RB", a: "in", b: "b", R: 100_000 };
    const r = solveCircuit(c);
    const ib = r.elements.Q1.extra!.ib;
    const ic = r.elements.Q1.current;
    expect(ic / ib).toBeGreaterThan(200);
    expect(ic / ib).toBeLessThan(260);
  });
});

describe("RC transient", () => {
  it("charges to 63.2% after one time constant", () => {
    const R = 10_000;
    const C = 100e-6; // tau = 1 s
    const dt = 1e-3;
    let caps: Record<string, number> = { C1: 0 };
    const els: SimElement[] = [
      { kind: "V", id: "V1", p: "a", n: "0", V: 5 },
      { kind: "R", id: "R1", a: "a", b: "b", R },
      { kind: "C", id: "C1", a: "b", b: "0", C },
    ];
    for (let t = 0; t < 1000; t++) {
      const r = solveCircuit(els, { dt, capVoltages: caps });
      caps = r.capVoltages;
    }
    expect(caps.C1 / 5).toBeCloseTo(1 - Math.exp(-1), 2);
  });
});
