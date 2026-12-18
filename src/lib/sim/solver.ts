/**
 * OHMSETU circuit solver.
 *
 * Modified Nodal Analysis (MNA) with Newton-Raphson iteration for nonlinear
 * devices (diodes, LEDs, NPN BJTs) and backward-Euler companion models for
 * capacitors. This is a genuine numerical solve of Kirchhoff's laws: every
 * value it returns comes from the circuit equations, never from animation or
 * random numbers.
 *
 * Conventions
 *  - Node "0" is ground (0 V).
 *  - Every terminal current is reported as the current flowing INTO the
 *    device at that terminal (SPICE convention).
 */

export const THERMAL_VOLTAGE = 0.025852; // kT/q at 300 K, volts

export interface DiodeModel {
  /** Saturation current (A) */
  Is: number;
  /** Emission coefficient */
  n: number;
  /** Series resistance (ohm) */
  Rs: number;
  /** Reverse breakdown voltage magnitude (V); undefined = no breakdown modelled */
  Bv?: number;
  /** Current at the breakdown knee (A), default 1 mA */
  Ibv?: number;
}

export interface BjtModel {
  Is: number;
  betaF: number;
  betaR: number;
}

export type SimElement =
  | { kind: "R"; id: string; a: string; b: string; R: number }
  | { kind: "V"; id: string; p: string; n: string; V: number }
  | { kind: "D"; id: string; a: string; k: string; model: DiodeModel }
  | { kind: "C"; id: string; a: string; b: string; C: number }
  | { kind: "SW"; id: string; a: string; b: string; closed: boolean }
  | { kind: "NPN"; id: string; c: string; b: string; e: string; model: BjtModel };

export interface ElementResult {
  /** Main current through the element (A). R/C/SW/D: a→b (anode→cathode). V: current delivered out of + terminal. NPN: collector current. */
  current: number;
  /** Voltage across the element (V): a−b, p−n, anode−cathode, or Vce for NPN */
  voltage: number;
  /** Power absorbed (W). Negative for a source delivering power. */
  power: number;
  /** Extra per-terminal currents (NPN: ib, ie) */
  extra?: Record<string, number>;
}

export interface SolveResult {
  ok: boolean;
  error?: string;
  converged: boolean;
  iterations: number;
  nodeVoltages: Record<string, number>;
  elements: Record<string, ElementResult>;
  /** Capacitor voltages after this step (for transient continuation) */
  capVoltages: Record<string, number>;
}

export interface SolveOptions {
  /** Timestep for transient analysis (s). If omitted: DC operating point (capacitors open). */
  dt?: number;
  /** Capacitor voltages at the previous timestep (V), keyed by element id */
  capVoltages?: Record<string, number>;
  /** Initial guess for node voltages */
  guess?: Record<string, number>;
  maxIterations?: number;
}

const GMIN = 1e-12;
const SWITCH_R_ON = 1e-3;
const EXP_LIMIT = 80;

/** exp() with linear continuation beyond EXP_LIMIT to avoid overflow during iteration */
function safeExp(x: number): { value: number; deriv: number } {
  if (x > EXP_LIMIT) {
    const e = Math.exp(EXP_LIMIT);
    return { value: e * (1 + x - EXP_LIMIT), deriv: e };
  }
  const e = Math.exp(x);
  return { value: e, deriv: e };
}

/** SPICE-style junction voltage limiting for robust Newton-Raphson convergence */
export function pnjlim(vnew: number, vold: number, vt: number, vcrit: number): number {
  if (vnew > vcrit && Math.abs(vnew - vold) > 2 * vt) {
    if (vold > 0) {
      const arg = 1 + (vnew - vold) / vt;
      return arg > 0 ? vold + vt * Math.log(arg) : vcrit;
    }
    return vt * Math.log(vnew / vt);
  }
  return vnew;
}

/** Dense Gaussian elimination with partial pivoting. Returns null if singular. */
export function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    let best = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > best) {
        best = v;
        pivot = r;
      }
    }
    if (best < 1e-18) return null;
    if (pivot !== col) [M[col], M[pivot]] = [M[pivot], M[col]];
    const p = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const f = M[r][col] / p;
      if (f === 0) continue;
      for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let c = r + 1; c < n; c++) s -= M[r][c] * x[c];
    x[r] = s / M[r][r];
  }
  return x;
}

/** Expand diodes with series resistance into an ideal junction + resistor (internal node). */
function expand(elements: SimElement[]): SimElement[] {
  const out: SimElement[] = [];
  for (const el of elements) {
    if (el.kind === "D" && el.model.Rs > 0) {
      const internal = `${el.id}#int`;
      out.push({ ...el, k: internal, model: { ...el.model, Rs: 0 } });
      out.push({ kind: "R", id: `${el.id}#rs`, a: internal, b: el.k, R: el.model.Rs });
    } else {
      out.push(el);
    }
  }
  return out;
}

interface Junction {
  vt: number;
  vcrit: number;
}

function junction(Is: number, n: number): Junction {
  const vt = n * THERMAL_VOLTAGE;
  return { vt, vcrit: vt * Math.log(vt / (Math.SQRT2 * Is)) };
}

/** Diode current and conductance at junction voltage v (including optional reverse breakdown) */
function diodeIV(v: number, m: DiodeModel): { i: number; g: number } {
  const vt = m.n * THERMAL_VOLTAGE;
  const f = safeExp(v / vt);
  let i = m.Is * (f.value - 1);
  let g = (m.Is * f.deriv) / vt;
  if (m.Bv !== undefined && v < 0) {
    // SPICE-style reverse breakdown: I = -Ibv * exp((-v - Bv) / Vt)
    const ibv = m.Ibv ?? 1e-3;
    const r = safeExp((-v - m.Bv) / THERMAL_VOLTAGE);
    i -= ibv * r.value;
    g += (ibv * r.deriv) / THERMAL_VOLTAGE;
  }
  return { i, g };
}

export function solveCircuit(input: SimElement[], opts: SolveOptions = {}): SolveResult {
  const elements = expand(input);
  const capPrev = opts.capVoltages ?? {};
  const empty: SolveResult = {
    ok: false,
    converged: false,
    iterations: 0,
    nodeVoltages: { "0": 0 },
    elements: {},
    capVoltages: { ...capPrev },
  };

  // Validate
  for (const el of elements) {
    if (el.kind === "V" && el.p === el.n) {
      return { ...empty, error: `Short circuit: both terminals of source ${el.id} are connected to the same node.` };
    }
    if (el.kind === "R" && !(el.R > 0)) return { ...empty, error: `Resistor ${el.id} must have a positive value.` };
    if (el.kind === "C" && !(el.C > 0)) return { ...empty, error: `Capacitor ${el.id} must have a positive value.` };
  }

  // Node indexing
  const nodeIndex = new Map<string, number>();
  const addNode = (n: string) => {
    if (n === "0" || nodeIndex.has(n)) return;
    nodeIndex.set(n, nodeIndex.size);
  };
  for (const el of elements) {
    switch (el.kind) {
      case "R":
      case "C":
      case "SW":
        addNode(el.a);
        addNode(el.b);
        break;
      case "V":
        addNode(el.p);
        addNode(el.n);
        break;
      case "D":
        addNode(el.a);
        addNode(el.k);
        break;
      case "NPN":
        addNode(el.c);
        addNode(el.b);
        addNode(el.e);
        break;
    }
  }
  const sources = elements.filter((e): e is Extract<SimElement, { kind: "V" }> => e.kind === "V");
  const N = nodeIndex.size;
  const size = N + sources.length;
  if (size === 0) {
    return { ...empty, ok: true, converged: true };
  }
  const idx = (n: string) => (n === "0" ? -1 : (nodeIndex.get(n) as number));

  // Initial guess
  const x = new Array<number>(size).fill(0);
  if (opts.guess) {
    for (const [n, v] of Object.entries(opts.guess)) {
      const i = nodeIndex.get(n);
      if (i !== undefined && Number.isFinite(v)) x[i] = v;
    }
  }
  const volt = (vec: number[], n: string) => (n === "0" ? 0 : vec[idx(n)]);

  // Junction limiting state
  const jState = new Map<string, number>();
  const hasNonlinear = elements.some((e) => e.kind === "D" || e.kind === "NPN");
  const maxIter = opts.maxIterations ?? 300;

  const attempt = (sourceScale: number, start: number[]): { x: number[]; iters: number; converged: boolean } | null => {
    let cur = [...start];
    for (let iter = 1; iter <= maxIter; iter++) {
      let limited = false;
      const limit = (key: string, raw: number, lim: number) => {
        if (Math.abs(raw - lim) > 1e-9) limited = true;
        jState.set(key, lim);
        return lim;
      };
      const G = Array.from({ length: size }, () => new Array<number>(size).fill(0));
      const rhs = new Array<number>(size).fill(0);
      const stampG = (a: string, b: string, g: number) => {
        const ia = idx(a);
        const ib = idx(b);
        if (ia >= 0) G[ia][ia] += g;
        if (ib >= 0) G[ib][ib] += g;
        if (ia >= 0 && ib >= 0) {
          G[ia][ib] -= g;
          G[ib][ia] -= g;
        }
      };
      /** current source of value I flowing INTO the device at node a and out at b, i.e. drawn from a */
      const stampI = (a: string, b: string, I: number) => {
        const ia = idx(a);
        const ib = idx(b);
        if (ia >= 0) rhs[ia] -= I;
        if (ib >= 0) rhs[ib] += I;
      };
      for (let i = 0; i < N; i++) G[i][i] += GMIN;

      let s = 0;
      for (const el of elements) {
        switch (el.kind) {
          case "R":
            stampG(el.a, el.b, 1 / el.R);
            break;
          case "SW":
            if (el.closed) stampG(el.a, el.b, 1 / SWITCH_R_ON);
            break;
          case "C":
            if (opts.dt && opts.dt > 0) {
              const g = el.C / opts.dt;
              const vprev = capPrev[el.id] ?? 0;
              stampG(el.a, el.b, g);
              // I_into_a = g(va - vb) - g*vprev  -> constant part -g*vprev
              stampI(el.a, el.b, -g * vprev);
            }
            break;
          case "V": {
            const k = N + s++;
            const ip = idx(el.p);
            const inn = idx(el.n);
            if (ip >= 0) {
              G[ip][k] += 1;
              G[k][ip] += 1;
            }
            if (inn >= 0) {
              G[inn][k] -= 1;
              G[k][inn] -= 1;
            }
            rhs[k] = el.V * sourceScale;
            break;
          }
          case "D": {
            const j = junction(el.model.Is, el.model.n);
            const rawVd = volt(cur, el.a) - volt(cur, el.k);
            let vd = rawVd;
            const old = jState.get(el.id) ?? 0;
            if (el.model.Bv !== undefined && vd < 0) {
              const ibv = el.model.Ibv ?? 1e-3;
              const vcr = THERMAL_VOLTAGE * Math.log(THERMAL_VOLTAGE / (Math.SQRT2 * ibv));
              const vr = pnjlim(-vd - el.model.Bv, -old - el.model.Bv, THERMAL_VOLTAGE, vcr);
              vd = -(vr + el.model.Bv);
            } else {
              vd = pnjlim(vd, old, j.vt, j.vcrit);
            }
            vd = limit(el.id, rawVd, vd);
            const { i, g } = diodeIV(vd, el.model);
            stampG(el.a, el.k, g + GMIN);
            stampI(el.a, el.k, i - g * vd);
            break;
          }
          case "NPN": {
            const m = el.model;
            const j = junction(m.Is, 1);
            const rawBe = volt(cur, el.b) - volt(cur, el.e);
            const rawBc = volt(cur, el.b) - volt(cur, el.c);
            const vbe = limit(el.id + ":be", rawBe, pnjlim(rawBe, jState.get(el.id + ":be") ?? 0, j.vt, j.vcrit));
            const vbc = limit(el.id + ":bc", rawBc, pnjlim(rawBc, jState.get(el.id + ":bc") ?? 0, j.vt, j.vcrit));
            const ef = safeExp(vbe / j.vt);
            const er = safeExp(vbc / j.vt);
            const If = m.Is * (ef.value - 1);
            const Ir = m.Is * (er.value - 1);
            const gf = (m.Is * ef.deriv) / j.vt + GMIN;
            const gr = (m.Is * er.deriv) / j.vt + GMIN;
            const Ic = If - Ir * (1 + 1 / m.betaR);
            const Ib = If / m.betaF + Ir / m.betaR;
            // partial derivatives w.r.t. vbe and vbc
            const dIc_dvbe = gf;
            const dIc_dvbc = -gr * (1 + 1 / m.betaR);
            const dIb_dvbe = gf / m.betaF;
            const dIb_dvbc = gr / m.betaR;
            const terminals: Array<{ node: string; I: number; dVbe: number; dVbc: number }> = [
              { node: el.c, I: Ic, dVbe: dIc_dvbe, dVbc: dIc_dvbc },
              { node: el.b, I: Ib, dVbe: dIb_dvbe, dVbc: dIb_dvbc },
              { node: el.e, I: -(Ic + Ib), dVbe: -(dIc_dvbe + dIb_dvbe), dVbc: -(dIc_dvbc + dIb_dvbc) },
            ];
            for (const t of terminals) {
              const row = idx(t.node);
              if (row < 0) continue;
              // J w.r.t node voltages: vbe = vb - ve, vbc = vb - vc
              const jb = t.dVbe + t.dVbc;
              const je = -t.dVbe;
              const jc = -t.dVbc;
              const lin = t.I - (t.dVbe * vbe + t.dVbc * vbc);
              const ib = idx(el.b);
              const ie = idx(el.e);
              const ic = idx(el.c);
              if (ib >= 0) G[row][ib] += jb;
              if (ie >= 0) G[row][ie] += je;
              if (ic >= 0) G[row][ic] += jc;
              rhs[row] -= lin;
            }
            break;
          }
        }
      }

      const next = solveLinear(G, rhs);
      if (!next || next.some((v) => !Number.isFinite(v))) return null;

      if (!hasNonlinear) return { x: next, iters: iter, converged: true };

      let maxDelta = 0;
      for (let i = 0; i < size; i++) {
        const d = Math.abs(next[i] - cur[i]);
        const tol = i < N ? 1e-6 + 1e-6 * Math.abs(next[i]) : 1e-9 + 1e-6 * Math.abs(next[i]);
        if (d > tol) maxDelta = Math.max(maxDelta, d);
      }
      cur = next;
      if (maxDelta === 0 && !limited && iter > 1) return { x: cur, iters: iter, converged: true };
    }
    return { x: cur, iters: maxIter, converged: false };
  };

  let result = attempt(1, x);
  if (!result) {
    return {
      ...empty,
      error:
        "The circuit equations are singular. Check for a voltage source shorted by a wire, two sources in parallel, or a source with no return path.",
    };
  }
  if (!result.converged) {
    // Source stepping fallback
    let start = new Array<number>(size).fill(0);
    let ok = true;
    let total = 0;
    for (const scale of [0.1, 0.25, 0.5, 0.75, 1]) {
      jState.clear();
      const r = attempt(scale, start);
      if (!r) {
        ok = false;
        break;
      }
      total += r.iters;
      start = r.x;
      result = { ...r, iters: total };
    }
    if (!ok || !result.converged) {
      return { ...empty, error: "The solver did not converge for this circuit.", iterations: total };
    }
  }

  const sol = result.x;
  const nodeVoltages: Record<string, number> = { "0": 0 };
  for (const [n, i] of nodeIndex) nodeVoltages[n] = sol[i];
  const V = (n: string) => nodeVoltages[n] ?? 0;

  const res: Record<string, ElementResult> = {};
  const capVoltages: Record<string, number> = { ...capPrev };
  let s = 0;
  for (const el of elements) {
    switch (el.kind) {
      case "R": {
        const v = V(el.a) - V(el.b);
        res[el.id] = { current: v / el.R, voltage: v, power: (v * v) / el.R };
        break;
      }
      case "SW": {
        const v = V(el.a) - V(el.b);
        const i = el.closed ? v / SWITCH_R_ON : 0;
        res[el.id] = { current: i, voltage: v, power: v * i };
        break;
      }
      case "C": {
        const v = V(el.a) - V(el.b);
        const i = opts.dt ? (el.C / opts.dt) * (v - (capPrev[el.id] ?? 0)) : 0;
        res[el.id] = { current: i, voltage: v, power: v * i };
        capVoltages[el.id] = v;
        break;
      }
      case "V": {
        const iInto = sol[N + s++];
        const delivered = -iInto;
        res[el.id] = { current: delivered, voltage: el.V, power: -delivered * el.V };
        break;
      }
      case "D": {
        const v = V(el.a) - V(el.k);
        const { i } = diodeIV(v, el.model);
        res[el.id] = { current: i, voltage: v, power: v * i };
        break;
      }
      case "NPN": {
        const vbe = V(el.b) - V(el.e);
        const vbc = V(el.b) - V(el.c);
        const m = el.model;
        const If = m.Is * (safeExp(vbe / THERMAL_VOLTAGE).value - 1);
        const Ir = m.Is * (safeExp(vbc / THERMAL_VOLTAGE).value - 1);
        const Ic = If - Ir * (1 + 1 / m.betaR);
        const Ib = If / m.betaF + Ir / m.betaR;
        const vce = V(el.c) - V(el.e);
        res[el.id] = { current: Ic, voltage: vce, power: Ic * vce + Ib * vbe, extra: { ib: Ib, ie: -(Ic + Ib), vbe } };
        break;
      }
    }
  }

  // Fold series-resistance sub-elements back into their parent diode
  for (const el of input) {
    if (el.kind === "D" && el.model.Rs > 0) {
      const junc = res[el.id];
      const rs = res[`${el.id}#rs`];
      if (junc && rs) {
        const v = V(el.a) - V(el.k);
        res[el.id] = { current: junc.current, voltage: v, power: v * junc.current };
        delete res[`${el.id}#rs`];
      }
    }
  }

  return {
    ok: true,
    converged: true,
    iterations: result.iters,
    nodeVoltages,
    elements: res,
    capVoltages,
  };
}
