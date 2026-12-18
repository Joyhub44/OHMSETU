import { describe, expect, it } from "vitest";
import { decodeBands, encodeBands, nextStandardValue, parallel, series } from "./resistor";
import { formatSI, parseSI } from "./format";

describe("resistor colour code", () => {
  it("decodes red-red-brown-gold as 220 Ω ±5%", () => {
    expect(decodeBands(["Red", "Red", "Brown", "Gold"])).toEqual({ ohms: 220, tolerance: 5 });
  });
  it("decodes a 5-band 4.7 kΩ ±1%", () => {
    expect(decodeBands(["Yellow", "Violet", "Black", "Brown", "Brown"])).toEqual({ ohms: 4700, tolerance: 1 });
  });
  it("encodes 4.7 kΩ", () => {
    expect(encodeBands(4700)).toEqual(["Yellow", "Violet", "Red", "Gold"]);
  });
  it("encodes 4.7 Ω using a gold multiplier", () => {
    expect(encodeBands(4.7)).toEqual(["Yellow", "Violet", "Gold", "Gold"]);
  });
  it("round-trips", () => {
    for (const v of [10, 47, 100, 220, 330, 1000, 2200, 10000, 47000, 100000, 1e6]) {
      expect(decodeBands(encodeBands(v)!).ohms).toBe(v);
    }
  });
  it("rejects values with too many significant digits", () => {
    expect(encodeBands(4710)).toBeNull();
  });
});

describe("combinations", () => {
  it("series and parallel", () => {
    expect(series([100, 220])).toBe(320);
    expect(parallel([100, 100])).toBeCloseTo(50);
  });
  it("picks the next standard E12 value", () => {
    expect(nextStandardValue(150)).toBe(150);
    expect(nextStandardValue(151)).toBe(180);
    expect(nextStandardValue(9000)).toBe(10000);
  });
});

describe("SI formatting", () => {
  it("formats", () => {
    expect(formatSI(0.0136, "A")).toBe("13.6 mA");
    expect(formatSI(4700, "Ω")).toBe("4.7 kΩ");
    expect(formatSI(1e-6, "F")).toBe("1 µF");
  });
  it("parses", () => {
    expect(parseSI("4.7k")).toBe(4700);
    expect(parseSI("10u")).toBeCloseTo(10e-6);
    expect(parseSI("220")).toBe(220);
    expect(parseSI("abc")).toBeNull();
  });
});
