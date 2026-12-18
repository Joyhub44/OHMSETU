/** Resistor colour code per IEC 60062. */

export interface BandColor {
  name: string;
  hex: string;
  digit: number | null;
  multiplier: number | null;
  tolerance: number | null; // percent
}

export const BAND_COLORS: BandColor[] = [
  { name: "Black", hex: "#111111", digit: 0, multiplier: 1, tolerance: null },
  { name: "Brown", hex: "#7b3f00", digit: 1, multiplier: 10, tolerance: 1 },
  { name: "Red", hex: "#d7261e", digit: 2, multiplier: 100, tolerance: 2 },
  { name: "Orange", hex: "#f07f13", digit: 3, multiplier: 1e3, tolerance: null },
  { name: "Yellow", hex: "#f5d90a", digit: 4, multiplier: 1e4, tolerance: null },
  { name: "Green", hex: "#1f9d3a", digit: 5, multiplier: 1e5, tolerance: 0.5 },
  { name: "Blue", hex: "#1e56d7", digit: 6, multiplier: 1e6, tolerance: 0.25 },
  { name: "Violet", hex: "#7d3cc8", digit: 7, multiplier: 1e7, tolerance: 0.1 },
  { name: "Grey", hex: "#8a8a8a", digit: 8, multiplier: 1e8, tolerance: 0.05 },
  { name: "White", hex: "#f5f5f5", digit: 9, multiplier: 1e9, tolerance: null },
  { name: "Gold", hex: "#c9a227", digit: null, multiplier: 0.1, tolerance: 5 },
  { name: "Silver", hex: "#c0c0c0", digit: null, multiplier: 0.01, tolerance: 10 },
];

export const colorByName = (name: string) => BAND_COLORS.find((c) => c.name === name)!;

export const DIGIT_COLORS = BAND_COLORS.filter((c) => c.digit !== null);
export const MULTIPLIER_COLORS = BAND_COLORS.filter((c) => c.multiplier !== null && c.multiplier <= 1e9);
export const TOLERANCE_COLORS = BAND_COLORS.filter((c) => c.tolerance !== null);

/** Decode a 4-band (2 digits) or 5-band (3 digits) resistor. */
export function decodeBands(bands: string[]): { ohms: number; tolerance: number } {
  const digits = bands.slice(0, bands.length - 2).map((b) => colorByName(b).digit ?? 0);
  const mult = colorByName(bands[bands.length - 2]).multiplier ?? 1;
  const tol = colorByName(bands[bands.length - 1]).tolerance ?? 20;
  const base = digits.reduce((acc, d) => acc * 10 + d, 0);
  return { ohms: Number((base * mult).toPrecision(6)), tolerance: tol };
}

/** Encode a resistance into band colour names. Returns null if not representable with the given digit count. */
export function encodeBands(ohms: number, digits: 2 | 3 = 2, tolerance = 5): string[] | null {
  if (!(ohms > 0)) return null;
  const exp = Math.floor(Math.log10(ohms)) - (digits - 1);
  const mantissa = Math.round(ohms / Math.pow(10, exp));
  if (Math.abs(mantissa * Math.pow(10, exp) - ohms) / ohms > 1e-6) return null;
  const mStr = String(mantissa).padStart(digits, "0");
  if (mStr.length !== digits) return null;
  const multColor = BAND_COLORS.find((c) => c.multiplier !== null && Math.abs(Math.log10(c.multiplier) - exp) < 1e-9);
  if (!multColor) return null;
  const tolColor = BAND_COLORS.find((c) => c.tolerance === tolerance) ?? colorByName("Gold");
  return [...mStr.split("").map((d) => DIGIT_COLORS[Number(d)].name), multColor.name, tolColor.name];
}

export const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export const E24 = [1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];

/** All E12 values between min and max ohms */
export function e12Range(min: number, max: number): number[] {
  const out: number[] = [];
  for (let decade = 1; decade <= 1e6; decade *= 10) {
    for (const m of E12) {
      const v = Number((m * decade).toPrecision(3));
      if (v >= min && v <= max) out.push(v);
    }
  }
  return out;
}

/** Nearest standard E-series value at or above a required resistance */
export function nextStandardValue(ohms: number, series: number[] = E12): number {
  const decade = Math.pow(10, Math.floor(Math.log10(ohms)));
  for (const d of [decade, decade * 10]) {
    for (const m of series) {
      const v = Number((m * d).toPrecision(3));
      if (v >= ohms - 1e-9) return v;
    }
  }
  return ohms;
}

export const series = (rs: number[]) => rs.reduce((a, b) => a + b, 0);
export const parallel = (rs: number[]) => 1 / rs.reduce((a, b) => a + 1 / b, 0);
