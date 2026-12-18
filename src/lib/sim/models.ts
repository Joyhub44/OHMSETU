import { THERMAL_VOLTAGE, type BjtModel, type DiodeModel } from "./solver";

/**
 * Device models used by the Virtual Lab.
 *
 * Diode/BJT parameters for 1N4148, 1N4007 and 2N2222A are the widely
 * published SPICE parameter sets for those parts. LED models are Shockley
 * fits calibrated to a typical forward voltage at 20 mA for each LED colour
 * family (e.g. ~2.0 V for red GaAsP/AlGaInP, ~3.1 V for blue/white InGaN),
 * matching the typical values in common 5 mm LED datasheets. Real LEDs vary
 * part-to-part; these are educational typical-device models.
 */

/** Fit a saturation current so the diode drops `vf` at `iRef` with the given n and Rs. */
export function fitIs(vf: number, iRef: number, n: number, rs: number): number {
  const vj = vf - iRef * rs;
  return iRef / (Math.exp(vj / (n * THERMAL_VOLTAGE)) - 1);
}

export interface LedColor {
  key: string;
  label: string;
  /** typical forward voltage at 20 mA */
  vf: number;
  /** display colour */
  hex: string;
  wavelength: string;
  /** typical absolute max continuous forward current (A) for a standard 5 mm LED */
  maxCurrent: number;
}

export const LED_COLORS: LedColor[] = [
  { key: "red", label: "Red", vf: 2.0, hex: "#ff3b3b", wavelength: "~625 nm", maxCurrent: 0.03 },
  { key: "yellow", label: "Yellow", vf: 2.1, hex: "#ffd23b", wavelength: "~590 nm", maxCurrent: 0.03 },
  { key: "green", label: "Green (InGaN)", vf: 3.0, hex: "#3bff7a", wavelength: "~525 nm", maxCurrent: 0.03 },
  { key: "blue", label: "Blue", vf: 3.1, hex: "#3b8bff", wavelength: "~470 nm", maxCurrent: 0.03 },
  { key: "white", label: "White", vf: 3.1, hex: "#f4f7ff", wavelength: "phosphor", maxCurrent: 0.03 },
];

export function ledModel(colorKey: string): DiodeModel {
  const c = LED_COLORS.find((l) => l.key === colorKey) ?? LED_COLORS[0];
  const n = 2;
  const Rs = 5;
  return { Is: fitIs(c.vf, 0.02, n, Rs), n, Rs, Bv: 5 };
}

export const DIODE_MODELS: Record<string, { label: string; model: DiodeModel; maxCurrent: number }> = {
  "1N4148": {
    label: "1N4148 small-signal",
    model: { Is: 2.52e-9, n: 1.752, Rs: 0.568, Bv: 100, Ibv: 100e-6 },
    maxCurrent: 0.3,
  },
  "1N4007": {
    label: "1N4007 rectifier",
    model: { Is: 7.02767e-9, n: 1.80803, Rs: 0.0341512, Bv: 1000, Ibv: 5e-6 },
    maxCurrent: 1,
  },
  ZENER_5V1: {
    label: "5.1 V Zener (1N4733A class)",
    model: { Is: 1e-14, n: 1, Rs: 1, Bv: 5.1, Ibv: 0.049 },
    maxCurrent: 0.178,
  },
};

export const BJT_MODELS: Record<string, { label: string; model: BjtModel; maxIc: number }> = {
  "2N2222A": { label: "2N2222A NPN", model: { Is: 14.34e-15, betaF: 255.9, betaR: 6.092 }, maxIc: 0.6 },
  BC547B: { label: "BC547B NPN", model: { Is: 1.8e-14, betaF: 290, betaR: 7 }, maxIc: 0.1 },
};
