import { fmtMa, fmtOhm, fmtV, type Bench, type Circuit, type Pt, type Reading, type TrayItem } from "./engine";

export type DistrictId = "home" | "market" | "school" | "clock" | "farm";

export interface District {
  id: DistrictId;
  name: string;
  about: string;
  built: boolean;
}

export const DISTRICTS: District[] = [
  { id: "home", name: "Home Street", about: "Trace the wires and close the loop.", built: true },
  { id: "market", name: "Market Lane", about: "Choose the right resistor for every sign.", built: true },
  { id: "school", name: "School Road", about: "Rewire the building in series and parallel.", built: false },
  { id: "clock", name: "Clock Tower", about: "Control time with diodes and capacitors.", built: false },
  { id: "farm", name: "Smart Farm", about: "Sense the world and switch a pump.", built: false },
];

export interface Verdict {
  /** good = solved, part = progress, bad = failed try, burn = the load burnt out */
  kind: "good" | "part" | "bad" | "burn";
  msg: string;
}

export interface Probe {
  id: string;
  label: string;
  read: (r: Reading) => string;
  /** Where to draw the test point on the circuit, if it has one */
  at?: Pt;
}

export interface Explain {
  split?: { label: string; volts: number }[];
  eq?: string;
  text: string;
}

export interface Mission {
  heading: string;
  say: string;
  goal: string;
  circuit: Circuit;
  tray: TrayItem[];
  start: Bench;
  probes: Probe[];
  predict: { q: string; opts: string[]; ans: number; /** Switch on straight after predicting */ reveal: boolean };
  verbs: { on: string; off: string; fresh: string };
  /** What the learner does before testing */
  how: string;
  hints: string[];
  pick: (s: Bench, itemId: string) => Bench;
  check: (r: Reading, s: Bench) => Verdict;
  explain: (r: Reading, s: Bench) => Explain;
  /** The learner's own result, kept in the notebook */
  result: (r: Reading, s: Bench) => string;
}

export interface MissionInfo {
  id: string;
  district: DistrictId;
  title: string;
  place: string;
  /** The idea, as written in the Engineer's Notebook */
  idea: string;
  blackout?: boolean;
  /** Repeated guessing swaps in new numbers */
  regen?: boolean;
  /** Variant 0 is the story; higher variants return later as new faults */
  make: (variant: number) => Mission;
}

const bench = (o: Partial<Bench> = {}): Bench => ({ on: false, burnt: false, fitted: {}, flipped: [], broken: [], seen: [], probe: "", ...o });
const verbs = { on: "Switch on", off: "Switch off", fresh: "Fit a new lamp" };
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
const fit = (part: string) => (s: Bench, id: string): Bench => ({ ...s, fitted: { ...s.fitted, [part]: id } });

/* The usual loop: battery on the left, switch and slot on top, load on the right. */
const LEFT_TOP: Pt[] = [[70, 90], [70, 60], [150, 60]];
const RIGHT: Pt[] = [[210, 60], [570, 60], [570, 104]];
const TO_SLOT: Pt[] = [[210, 60], [272, 60]];
const FROM_SLOT: Pt[] = [[428, 60], [570, 60], [570, 104]];
const RETURN: Pt[] = [[570, 186], [570, 226], [70, 226], [70, 192]];

const wireItems = (n: number): TrayItem[] => Array.from({ length: n }, (_, i) => ({ id: `w${i + 1}`, label: `New wire ${i + 1}`, icon: "wire" as const }));
const mend = (s: Bench, id: string): Bench => ({ ...s, broken: s.broken.filter((w) => w !== id) });

/* ---------- Home Street ---------- */

function doorbell(v: number): Mission {
  const cut = ["w3", "w2", "w1"][v % 3];
  const volts = [9, 6, 12][v % 3];
  return {
    heading: v ? "Another bell has gone quiet" : "The silent doorbell",
    say: v ? "Meera: “The bell next door has stopped too. The wires look perfect.”" : "Meera: “I press and press, but nobody hears. The wires look perfect.”",
    goal: "Make the bell ring",
    circuit: {
      parts: [
        { id: "batt", kind: "battery", x: 70, y: 142, a: "p", b: "0", volts },
        { id: "sw", kind: "switch", x: 180, y: 60, a: "s1", b: "s2" },
        { id: "load", kind: "bell", x: 570, y: 145, a: "b1", b: "b2", ohms: volts * 10, full: 100 },
      ],
      wires: [
        { id: "w1", pts: LEFT_TOP, via: "w1", a: "p", b: "s1" },
        { id: "w2", pts: RIGHT, via: "w2", a: "s2", b: "b1" },
        { id: "w3", pts: RETURN, via: "w3", a: "b2", b: "0" },
      ],
    },
    tray: wireItems(3),
    start: bench({ broken: [cut], probe: "A" }),
    probes: [
      { id: "A", label: "A", at: [70, 74], read: (r) => fmtV(r.at("p")) },
      { id: "B", label: "B", at: [128, 60], read: (r) => fmtV(r.at("s1")) },
      { id: "C", label: "C", at: [238, 60], read: (r) => fmtV(r.at("s2")) },
      { id: "D", label: "D", at: [570, 84], read: (r) => fmtV(r.at("b1")) },
      { id: "E", label: "E", at: [570, 206], read: (r) => fmtV(r.at("b2")) },
      { id: "F", label: "F", at: [110, 226], read: () => fmtV(0) },
    ],
    predict: { q: "One wire is broken inside its plastic cover. What will the bell do?", opts: ["Ring softly", "Stay silent", "Ring, because the other wires are fine"], ans: 1, reveal: true },
    verbs: { on: "Press the bell", off: "Let go", fresh: "Fit a new bell" },
    how: "Hold the bell on and touch the test points. Then replace the wire you suspect.",
    hints: [
      "Press the bell, then compare the voltage at each letter. Where does it change?",
      "The two ends of a good wire show the same voltage. The two ends of a broken wire do not.",
      "In another circuit, one end of a wire shows 5 V and the other end shows 0 V. That wire is the broken one.",
    ],
    pick: mend,
    check: (r) => (Math.abs(r.ma("load")) > 80 ? { kind: "good", msg: "Ding dong!" } : { kind: "bad", msg: "No current flows, so the bell is silent." }),
    explain: () => ({
      text:
        cut === "w3"
          ? "The broken wire was on the way back to the battery. Current needs the whole loop, out and home again."
          : "The gap was on the way out, but a gap anywhere in the loop stops the current everywhere.",
    }),
    result: (r) => `Replaced wire ${cut[1]}. Then ${fmtMa(r.ma("load"))} rang the bell.`,
  };
}

function torch(v: number): Mission {
  const n = v % 2 ? 3 : 2;
  const bad = v % 2 ? `c${1 + ((v >> 1) % 3)}` : v % 4 ? "c1" : "c2";
  const xs = n === 3 ? [170, 310, 450] : [220, 400];
  const node = (i: number) => (i === 0 ? "p" : i === n ? "0" : `m${i}`);
  const full = n * 1.5;
  return {
    heading: v ? "The torch sulks again" : "The torch that sulks",
    say: v ? `Kabir: “I put ${n} new cells in. Why won’t it shine properly?”` : "Kabir: “I put in two brand new cells, and it still won’t shine!”",
    goal: `Give the lamp its full ${full} V`,
    circuit: {
      parts: [
        ...xs.map((x, i) => ({ id: `c${i + 1}`, kind: "cell" as const, x, y: 226, a: node(i), b: node(i + 1), volts: 1.5, pick: `c${i + 1}`, text: `${i + 1}` })),
        { id: "sw", kind: "switch", x: 180, y: 60, a: "p", b: "l" },
        { id: "load", kind: "lamp", x: 570, y: 145, a: "l", b: "0", ohms: n * 10, full: 150 },
      ],
      wires: [
        { id: "x1", pts: [[xs[0] - 55, 226], [70, 226], [70, 60], [150, 60]], via: "sw" },
        { id: "x2", pts: RIGHT, via: "sw" },
        { id: "x3", pts: [[570, 186], [570, 226], [xs[n - 1] + 55, 226]], via: "sw" },
        ...xs.slice(1).map((x, i) => ({ id: `y${i}`, pts: [[x - 55, 226], [xs[i] + 55, 226]] as Pt[], via: "sw" })),
      ],
    },
    tray: xs.map((_, i) => ({ id: `c${i + 1}`, label: `Turn cell ${i + 1}`, icon: "turn" })),
    start: bench({ flipped: [bad], probe: "lamp" }),
    probes: [{ id: "lamp", label: "Lamp", read: (r) => fmtV(Math.abs(r.at("l"))) }, { id: "cur", label: "Current", read: (r) => fmtMa(Math.abs(r.ma("load"))) }],
    predict:
      n === 2
        ? { q: "Each cell gives 1.5 V, but one faces backwards. How many volts reach the lamp?", opts: ["3 V", "1.5 V", "0 V"], ans: 2, reveal: true }
        : { q: "Three 1.5 V cells, and one faces backwards. How many volts reach the lamp?", opts: ["4.5 V", "3 V", "1.5 V"], ans: 2, reveal: true },
    verbs,
    how: "Tap a cell to turn it around, then switch on.",
    hints: ["Look at the + on each cell. Do they all point the same way round the loop?", "Cells that face the same way add up. A backwards cell takes its 1.5 V away.", "Four cells with one backwards give 1.5 + 1.5 + 1.5 − 1.5 = 3 V."],
    pick: (s, id) => ({ ...s, flipped: toggle(s.flipped, id) }),
    check: (r) => {
      const volts = Math.abs(r.at("l"));
      return volts > full - 0.2 ? { kind: "good", msg: "Bright!" } : { kind: "bad", msg: volts < 0.1 ? "The lamp gets 0 V. The cells cancel each other out." : `The lamp gets only ${fmtV(volts)}, so it is dim.` };
    },
    explain: () => ({ eq: `${xs.map(() => "1.5").join(" + ")} = ${full} V`, text: "Cells in a line add up when they all face the same way. A lamp works in either direction, so turning every cell around would light it too." }),
    result: (r) => `${n} cells facing the same way gave the lamp ${fmtV(Math.abs(r.at("l")))}.`,
  };
}

const THINGS: TrayItem[][] = [
  [
    { id: "key", label: "Iron key", icon: "thing", ohms: 0.05 },
    { id: "eraser", label: "Eraser", icon: "thing", ohms: Infinity },
    { id: "spoon", label: "Steel spoon", icon: "thing", ohms: 0.05 },
    { id: "comb", label: "Plastic comb", icon: "thing", ohms: Infinity },
    { id: "coin", label: "Coin", icon: "thing", ohms: 0.05 },
  ],
  [
    { id: "stick", label: "Dry stick", icon: "thing", ohms: Infinity },
    { id: "nail", label: "Iron nail", icon: "thing", ohms: 0.05 },
    { id: "foil", label: "Kitchen foil", icon: "thing", ohms: 0.05 },
    { id: "button", label: "Shirt button", icon: "thing", ohms: Infinity },
    { id: "spoon", label: "Steel spoon", icon: "thing", ohms: 0.05 },
  ],
];

function missingPiece(v: number): Mission {
  const tray = THINGS[v % 2];
  const metals = tray.filter((t) => Number.isFinite(t.ohms));
  const opts = v % 2 ? ["Dry stick", "Shirt button", "Iron nail"] : ["Eraser", "Iron key", "Plastic comb"];
  return {
    heading: v ? "Another gap in the wire" : "The missing piece",
    say: "Yusuf the postman: “The storm tore a piece out of the street lamp’s wire. Can we bridge it with something from my bag?”",
    goal: `Find all ${metals.length} things that carry current`,
    circuit: {
      parts: [
        { id: "batt", kind: "battery", x: 70, y: 142, a: "p", b: "0", volts: 6 },
        { id: "sw", kind: "switch", x: 180, y: 60, a: "p", b: "s" },
        { id: "gap", kind: "slot", x: 350, y: 60, a: "s", b: "l" },
        { id: "load", kind: "lamp", x: 570, y: 145, a: "l", b: "0", ohms: 60, full: 100 },
      ],
      wires: [
        { id: "x1", pts: LEFT_TOP, via: "gap" },
        { id: "x2", pts: TO_SLOT, via: "gap" },
        { id: "x3", pts: FROM_SLOT, via: "gap" },
        { id: "x4", pts: RETURN, via: "gap" },
      ],
    },
    tray,
    start: bench({ probe: "cur" }),
    probes: [{ id: "cur", label: "Current", read: (r) => fmtMa(r.ma("load")) }],
    predict: { q: "Which of these would light the lamp?", opts, ans: v % 2 ? 2 : 1, reveal: false },
    verbs,
    how: "Put something in the gap, then switch on.",
    hints: ["What do the things that worked have in common?", "Think about what wires are made of, and what covers them.", "A copper pipe carries current. A rubber glove does not."],
    pick: fit("gap"),
    check: (r, s) => {
      const name = tray.find((t) => t.id === s.fitted.gap)?.label;
      if (!name) return { kind: "bad", msg: "The gap is still open, so nothing flows." };
      if (r.ma("load") < 50) return { kind: "part", msg: `${name}: no current. This material does not conduct.` };
      const found = metals.filter((t) => s.seen.includes(t.id) || t.id === s.fitted.gap).length;
      return found === metals.length ? { kind: "good", msg: "All found." } : { kind: "part", msg: `${name}: the lamp lights! You have found ${found} of ${metals.length}.` };
    },
    explain: () => ({ text: `${metals.map((m) => m.label).join(", ")}: all metal, and metals conduct. Rubber, plastic and dry wood do not, which is why wires wear a plastic coat.` }),
    result: () => `${metals.map((m) => m.label).join(", ")} carried the current.`,
  };
}

function gateLamp(v: number): Mission {
  const need = v % 2 ? 12 : 6;
  const volts = v % 2 ? [6, 9, 12, 18] : [3, 4.5, 6, 9];
  const first = volts[0];
  const ma = (first / need) * 100;
  return {
    heading: v ? "The mystery at the next gate" : "The gate lamp mystery",
    say: "Nani: “My gate lamp is weak. I am sure it eats up the current, and none is left to go home.”",
    goal: "Measure both sides of the lamp, then make it bright",
    circuit: {
      parts: [
        { id: "batt", kind: "battery", x: 70, y: 142, a: "p", b: "0", volts: first },
        { id: "sw", kind: "switch", x: 180, y: 60, a: "p", b: "l" },
        { id: "load", kind: "lamp", x: 570, y: 145, a: "l", b: "0", ohms: need * 10, full: 100, text: `${need} V lamp` },
      ],
      wires: [
        { id: "x1", pts: LEFT_TOP, via: "load" },
        { id: "x2", pts: RIGHT, via: "load" },
        { id: "x3", pts: RETURN, via: "load" },
      ],
    },
    tray: volts.map((x) => ({ id: `b${x}`, label: `${x} V`, icon: "battery", volts: x })),
    start: bench({ fitted: { batt: `b${first}` }, probe: "A" }),
    probes: [
      { id: "A", label: "Before the lamp", at: [440, 60], read: (r) => fmtMa(r.ma("load")) },
      { id: "B", label: "After the lamp", at: [440, 226], read: (r) => fmtMa(r.ma("load")) },
    ],
    predict: { q: `${ma} mA goes into the lamp. How much comes out?`, opts: ["Less than that", `The same, ${ma} mA`, "None"], ans: 1, reveal: true },
    verbs,
    how: "Measure at A and B while the lamp is on. Then choose a battery.",
    hints: ["Compare the two readings. Did any current go missing?", "The lamp needs a stronger push, not more leftover current. What does its label say?", "A 24 V lamp on a 12 V battery is dim. On 24 V it is just right."],
    pick: fit("batt"),
    check: (r, s) => {
      const i = r.ma("load");
      if (i > 125) return { kind: "burn", msg: `${fmtMa(i)}. Too strong a push, and the lamp burnt out. No harm done, fit a new one.` };
      if (i < 95) return { kind: s.seen.includes("A") && s.seen.includes("B") ? "bad" : "part", msg: `${fmtMa(i)}. The lamp is still dim.` };
      return s.seen.includes("A") && s.seen.includes("B") ? { kind: "good", msg: "Bright, and the readings match." } : { kind: "part", msg: "Bright! Now measure both sides of the lamp, A and B." };
    },
    explain: (r) => ({ eq: `${fmtMa(r.ma("load"))} in = ${fmtMa(r.ma("load"))} out`, text: "The lamp uses energy, not current. All the current goes home to the battery. A battery with the right voltage pushes the right amount through." }),
    result: (r) => `${need} V lamp on ${need} V: ${fmtMa(r.ma("load"))} before it and the same after it.`,
  };
}

function staircase(v: number): Mission {
  const cut = ["w3", "w1", "w2"][v % 3];
  const bad = v % 2 ? "c2" : "c1";
  return {
    heading: "Blackout: the dark staircase",
    say: "Everyone in the building: “The stairs are pitch dark, and there is more than one thing wrong!”",
    goal: "Find all three faults and light the stairs",
    circuit: {
      parts: [
        { id: "c1", kind: "cell", x: 220, y: 226, a: "p", b: "m", volts: 1.5, pick: "c1", text: "1" },
        { id: "c2", kind: "cell", x: 400, y: 226, a: "m", b: "0", volts: 1.5, pick: "c2", text: "2" },
        { id: "sw", kind: "switch", x: 180, y: 60, a: "s1", b: "s2" },
        { id: "gap", kind: "slot", x: 350, y: 60, a: "s3", b: "l" },
        { id: "load", kind: "lamp", x: 570, y: 145, a: "l", b: "r", ohms: 20, full: 150 },
      ],
      wires: [
        { id: "w1", pts: [[165, 226], [70, 226], [70, 60], [150, 60]], via: "w1", a: "p", b: "s1" },
        { id: "w2", pts: TO_SLOT, via: "w2", a: "s2", b: "s3" },
        { id: "x1", pts: FROM_SLOT, via: "gap" },
        { id: "w3", pts: [[570, 186], [570, 226], [455, 226]], via: "w3", a: "r", b: "0" },
        { id: "x2", pts: [[345, 226], [275, 226]], via: "w3" },
      ],
    },
    tray: [
      { id: "comb", label: "Plastic comb", icon: "thing", ohms: Infinity },
      { id: "key", label: "Iron key", icon: "thing", ohms: 0.05 },
      { id: "c1", label: "Turn cell 1", icon: "turn" },
      { id: "c2", label: "Turn cell 2", icon: "turn" },
      ...wireItems(3),
    ],
    start: bench({ broken: [cut], flipped: [bad], fitted: { gap: "comb" }, probe: "A" }),
    probes: [
      { id: "A", label: "A", at: [110, 226], read: (r) => fmtV(r.at("p")) },
      { id: "B", label: "B", at: [128, 60], read: (r) => fmtV(r.at("s1")) },
      { id: "C", label: "C", at: [241, 60], read: (r) => fmtV(r.at("s2")) },
      { id: "D", label: "D", at: [470, 60], read: (r) => fmtV(r.at("l")) },
      { id: "E", label: "E", at: [570, 206], read: (r) => fmtV(r.at("r")) },
      { id: "F", label: "F", at: [490, 226], read: () => fmtV(0) },
    ],
    predict: { q: "There are three faults. If you fix only two, what will the lamp do?", opts: ["Glow faintly", "Stay dark", "Shine normally"], ans: 1, reveal: true },
    verbs,
    how: "Test, repair, and test again. There are no hints in a blackout.",
    hints: [],
    pick: (s, id) => (id.startsWith("w") ? mend(s, id) : id.startsWith("c") && id !== "comb" ? { ...s, flipped: toggle(s.flipped, id) } : fit("gap")(s, id)),
    check: (r) => (Math.abs(r.ma("load")) > 140 ? { kind: "good", msg: "The stairs are lit!" } : { kind: "bad", msg: "Still dark. Something in the loop is wrong." }),
    explain: () => ({ text: "A gap, a backwards cell and a piece of plastic. Any one of them is enough to keep the whole loop dark, so a good engineer checks one thing at a time." }),
    result: (r) => `Fixed wire ${cut[1]}, cell ${bad[1]} and the plastic comb. ${fmtMa(Math.abs(r.ma("load")))} lit the stairs.`,
  };
}

/* ---------- Market Lane ---------- */

export const SIGN_LOW = 12;
export const SIGN_HIGH = 20;
const SIGN_BURN = 25;
const VALUES = [100, 220, 330, 470, 680, 1000, 2200];
const SHOPS = [
  { who: "Rafiq", sign: "CHAI", color: "#ffb84d" },
  { who: "Anu", sign: "BOOKS", color: "#7fe3f5" },
  { who: "Dadu", sign: "CLOCKS", color: "#ff9ec4" },
];
const signGrade = (ma: number) => (ma < SIGN_LOW ? "dim" : ma <= SIGN_HIGH ? "good" : ma <= SIGN_BURN ? "hot" : "burn");

interface SignSetup {
  shop: number;
  volts: number;
  vf: number;
  tray: number[];
  fitted: number;
  heading: string;
  say: string;
  predict: Mission["predict"];
  hints: string[];
}

function sign(o: SignSetup): Mission {
  const shop = SHOPS[o.shop];
  const left = o.volts - o.vf;
  const fitted = (s: Bench) => Number(s.fitted.gap);
  return {
    heading: o.heading,
    say: o.say,
    goal: `Get ${SIGN_LOW} to ${SIGN_HIGH} mA through the sign`,
    circuit: {
      parts: [
        { id: "batt", kind: "battery", x: 70, y: 142, a: "p", b: "0", volts: o.volts },
        { id: "sw", kind: "switch", x: 180, y: 60, a: "p", b: "s" },
        { id: "gap", kind: "slot", x: 350, y: 60, a: "s", b: "l" },
        { id: "load", kind: "sign", x: 562, y: 145, a: "l", b: "0", vf: o.vf, full: 16, text: shop.sign, color: shop.color },
      ],
      wires: [
        { id: "x1", pts: LEFT_TOP, via: "gap" },
        { id: "x2", pts: TO_SLOT, via: "gap" },
        { id: "x3", pts: FROM_SLOT, via: "gap" },
        { id: "x4", pts: RETURN, via: "gap" },
      ],
    },
    tray: o.tray.map((r) => ({ id: `${r}`, label: fmtOhm(r), icon: "resistor", ohms: r })),
    start: bench({ fitted: { gap: `${o.fitted}` }, probe: "cur" }),
    probes: [
      { id: "cur", label: "Current", read: (r) => fmtMa(r.ma("load")) },
      { id: "res", label: "Resistor", read: (r) => fmtV(r.across("gap")) },
      { id: "sign", label: "Sign", read: (r) => fmtV(r.across("load")) },
    ],
    predict: o.predict,
    verbs: { ...verbs, fresh: "Fit a new sign" },
    how: "Drag a resistor into the gap, or tap one. Then switch on.",
    hints: o.hints,
    pick: fit("gap"),
    check: (r) => {
      const i = r.ma("load");
      const a = fmtMa(i);
      switch (signGrade(i)) {
        case "good":
          return { kind: "good", msg: "Bright and safe." };
        case "dim":
          return { kind: "bad", msg: `${a}. Too little current, so the sign is dim.` };
        case "hot":
          return { kind: "bad", msg: `${a}. Bright, but too much current. This sign would not last.` };
        default:
          return { kind: "burn", msg: `${a}. Far too much current, and the sign burnt out. No harm done, fit a new one.` };
      }
    },
    explain: (r, s) => ({
      split: [
        { label: "Sign", volts: o.vf },
        { label: "Resistor", volts: left },
      ],
      eq: `${left} V ÷ ${fmtOhm(fitted(s))} ≈ ${fmtMa(r.ma("load"))}`,
      text: `The battery’s ${o.volts} V is shared around the loop. Less resistance, or more volts left over, lets more current flow.`,
    }),
    result: (r, s) => `${o.volts} V battery, ${o.vf} V sign: ${fmtOhm(fitted(s))} gave ${fmtMa(r.ma("load"))}.`,
  };
}

/** A fresh, always solvable sign for returning faults. */
function signVariant(shop: number, v: number): SignSetup {
  const volts = [9, 6, 12][(v + shop) % 3];
  const vf = v % 2 ? 3 : 2;
  const ideal = (r: number) => ((volts - vf) / r) * 1000;
  const good = VALUES.findIndex((r) => signGrade(ideal(r)) === "good");
  const from = Math.min(Math.max(good - 2, 0), VALUES.length - 5);
  const tray = VALUES.slice(from, from + 5);
  const fitted = v % 4 < 2 ? tray[4] : tray[0];
  return {
    shop,
    volts,
    vf,
    tray,
    fitted,
    heading: "A new sign, a new battery",
    say: `${SHOPS[shop].who}: “I changed the sign and the battery, and it is wrong again. Can you help?”`,
    predict: {
      q: `${volts} V battery, a sign that uses ${vf} V, and ${fmtOhm(fitted)} fitted. What will happen?`,
      opts: ["Too dim", "Bright and safe", "Too much current"],
      ans: signGrade(ideal(fitted)) === "dim" ? 0 : 2,
      reveal: true,
    },
    hints: ["How many volts are left after the sign takes its share?", "Volts left ÷ ohms = current. Aim for 12 to 20 mA.", "On another sign, 5 V left across 500 Ω gives 0.010 A, which is 10 mA."],
  };
}

const TRAY = [100, 220, 470, 1000, 2200];
const chai = (v: number) =>
  sign(
    v
      ? signVariant(0, v)
      : {
          shop: 0, volts: 9, vf: 2, tray: TRAY, fitted: 2200,
          heading: "The chai stall is too dim",
          say: "Rafiq: “Nobody can see my sign! It glows, but only just.”",
          predict: { q: "If you fit a smaller resistor, what happens to the current?", opts: ["It goes up", "It goes down", "It stays the same"], ans: 0, reveal: false },
          hints: ["Which way did the current move when you changed the resistor? Keep going that way, but not too far.", "The sign uses 2 V of the 9 V. How many volts are left for the resistor?", "Volts left ÷ ohms = current. On another sign, 5 V left across 500 Ω gives 0.010 A, which is 10 mA."],
        },
  );
const books = (v: number) =>
  sign(
    v
      ? signVariant(1, v)
      : {
          shop: 1, volts: 6, vf: 2, tray: TRAY, fitted: 470,
          heading: "The book shop has a smaller battery",
          say: "Anu: “I copied Rafiq’s 470 Ω resistor. But my battery is 6 V, not 9 V.”",
          predict: { q: "What will Anu’s sign do with 470 Ω?", opts: ["Shine just like Rafiq’s", "Glow too dim", "Burn out"], ans: 1, reveal: true },
          hints: ["The battery gives a smaller push now. Does the resistor need to hold back more, or less?", "The sign still uses 2 V. How many of the 6 V are left for the resistor?", "Volts left ÷ ohms = current. On another sign, 3 V left across 200 Ω gives 0.015 A, which is 15 mA."],
        },
  );
const clocks = (v: number) =>
  sign(
    v
      ? signVariant(2, v)
      : {
          shop: 2, volts: 12, vf: 2, tray: [220, 470, 680, 1000, 2200], fitted: 1000,
          heading: "The clock shop, without hints",
          say: "Dadu: “A 12 V battery, engineer. The last person guessed, and I lost three signs.”",
          predict: { q: "With 1 kΩ fitted, how much current will flow?", opts: ["12 mA", "10 mA", "22 mA"], ans: 1, reveal: true },
          hints: [],
        },
  );

export const MISSIONS: MissionInfo[] = [
  { id: "doorbell", district: "home", title: "The silent doorbell", place: "Meera’s door", idea: "Current needs a complete loop, out and back.", make: doorbell },
  { id: "torch", district: "home", title: "The torch that sulks", place: "Kabir’s torch", idea: "Cells facing the same way add their voltages.", make: torch },
  { id: "missing-piece", district: "home", title: "The missing piece", place: "The street lamp", idea: "Metals conduct. Rubber, plastic and dry wood do not.", make: missingPiece },
  { id: "gate-lamp", district: "home", title: "The gate lamp mystery", place: "Nani’s gate", idea: "A lamp does not use up current. The same amount comes out.", make: gateLamp },
  { id: "staircase", district: "home", title: "The dark staircase", place: "The staircase", idea: "One fault anywhere stops the whole loop, so check one thing at a time.", blackout: true, make: staircase },
  { id: "chai", district: "market", title: "The chai stall", place: "The chai stall", idea: "Less resistance lets more current flow.", regen: true, make: chai },
  { id: "books", district: "market", title: "The book shop", place: "The book shop", idea: "The right resistor depends on the battery.", regen: true, make: books },
  { id: "clocks", district: "market", title: "The clock shop", place: "The clock shop", idea: "Current = volts left over ÷ resistance.", regen: true, make: clocks },
];

export const missionsIn = (d: DistrictId) => MISSIONS.filter((m) => m.district === d);
export const getMission = (id: string) => MISSIONS.find((m) => m.id === id);
