const PREFIXES: Array<[number, string]> = [
  [1e9, "G"],
  [1e6, "M"],
  [1e3, "k"],
  [1, ""],
  [1e-3, "m"],
  [1e-6, "µ"],
  [1e-9, "n"],
  [1e-12, "p"],
];

/** Format a value with an SI prefix, e.g. formatSI(0.0136, "A") → "13.6 mA" */
export function formatSI(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value)) return `— ${unit}`;
  if (value === 0) return `0 ${unit}`;
  const abs = Math.abs(value);
  for (const [scale, prefix] of PREFIXES) {
    if (abs >= scale * 0.9995) {
      const v = value / scale;
      return `${Number(v.toPrecision(digits))} ${prefix}${unit}`;
    }
  }
  return `${Number((value / 1e-12).toPrecision(digits))} p${unit}`;
}

export const formatOhms = (r: number) => formatSI(r, "Ω");

/** Parse strings like "4.7k", "220", "10u", "1M", "100n" into numbers */
export function parseSI(input: string): number | null {
  const m = input.trim().replace(/Ω|ohm(s)?|F|H|V|A/gi, "").match(/^([0-9]*\.?[0-9]+)\s*([GMkmuµnp]?)$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  const mult: Record<string, number> = { G: 1e9, M: 1e6, k: 1e3, "": 1, m: 1e-3, u: 1e-6, µ: 1e-6, n: 1e-9, p: 1e-12 };
  return n * mult[m[2]];
}
