import type { LabKey } from "./types";

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  order: number;
  title: string;
  minutes: number;
  goal: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  widget: LabKey | "ohms-law" | "series-parallel";
  keyPoints: string[];
  formulas: string[];
  quiz: QuizQuestion[];
  labPreset?: string;
  components: string[];
}

export interface LearningPath {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced" | "Professional";
  description: string;
  status: "available" | "planned";
  lessons: Lesson[];
  plannedTopics?: string[];
}

const BEGINNER: Lesson[] = [
  {
    id: "voltage-current-charge",
    order: 1,
    title: "Voltage, current and charge",
    minutes: 12,
    goal: "Understand what actually moves in a circuit and what pushes it.",
    sections: [
      {
        heading: "Charge is the 'stuff' that moves",
        paragraphs: [
          "All matter contains electric charge. In metal wires, some electrons are free to move between atoms. Charge is measured in coulombs (C); one coulomb is the charge of about 6.24 × 10¹⁸ electrons.",
          "Electric current is the rate at which charge flows past a point: I = Q / t. One ampere (A) is one coulomb per second. In electronics we mostly deal with milliamps (mA): an indicator LED uses about 10–20 mA.",
        ],
      },
      {
        heading: "Voltage is the push",
        paragraphs: [
          "Voltage (potential difference) is the energy given to each coulomb of charge: 1 volt = 1 joule per coulomb. A battery maintains a voltage between its terminals by chemical reactions.",
          "Voltage is always measured between two points. When we say 'this node is at 3.3 V', we mean 3.3 V relative to ground (0 V), the reference point of the circuit.",
        ],
      },
      {
        heading: "A circuit must be a closed loop",
        paragraphs: [
          "Current only flows if there is a complete path from the source's positive terminal, through the load, and back to its negative terminal. Break the loop anywhere and current stops everywhere in that loop.",
          "By convention, 'conventional current' flows from + to −. Electrons actually drift the other way, but every circuit law works the same with the convention, so engineers use it.",
        ],
      },
    ],
    widget: "ohms-law",
    keyPoints: ["Current = flow of charge (A)", "Voltage = energy per charge (V), measured between two points", "Current needs a closed loop"],
    formulas: ["I = Q / t", "V = W / Q", "P = V × I"],
    quiz: [
      { q: "A current of 2 A flows for 3 s. How much charge passed?", options: ["0.67 C", "5 C", "6 C", "1.5 C"], answer: 2, explanation: "Q = I × t = 2 A × 3 s = 6 C." },
      { q: "Voltage is best described as…", options: ["The amount of electrons in a wire", "Energy given to each unit of charge", "The speed of electrons", "The resistance of a wire"], answer: 1, explanation: "1 V = 1 J/C: voltage is energy per unit charge." },
      { q: "A switch in a single loop is opened. What happens to the current?", options: ["It increases", "It stops everywhere in the loop", "It stops only after the switch", "It reverses"], answer: 1, explanation: "A series loop has one path. Opening it anywhere stops current throughout." },
      { q: "A 5 V USB supply delivers 0.5 A. What power does it deliver?", options: ["2.5 W", "10 W", "0.1 W", "5.5 W"], answer: 0, explanation: "P = V × I = 5 × 0.5 = 2.5 W." },
    ],
    components: ["resistor"],
  },
  {
    id: "ohms-law",
    order: 2,
    title: "Resistance and Ohm's law",
    minutes: 15,
    goal: "Use V = I × R to predict current, and choose resistors that won't overheat.",
    sections: [
      {
        heading: "Resistance opposes current",
        paragraphs: [
          "Resistance (R, in ohms Ω) describes how strongly a material opposes current. Copper wire has very low resistance; the carbon film in a resistor is designed to have a precise, higher resistance.",
          "Georg Ohm found that for many materials, current is proportional to voltage: V = I × R. Double the voltage across a resistor and the current doubles.",
        ],
      },
      {
        heading: "Power and heat",
        paragraphs: [
          "Every resistor turns electrical energy into heat: P = V × I = I²R = V²/R. Small through-hole resistors are typically rated ¼ W. Good practice keeps actual dissipation below half the rating.",
          "Example: 12 V across 100 Ω → I = 0.12 A, P = 1.44 W. A ¼ W resistor would burn; you need a 2–3 W part or a different design.",
        ],
      },
      {
        heading: "Reading the colour code",
        paragraphs: [
          "Four-band resistors use two digit bands, a multiplier and a tolerance band. Red-Red-Brown-Gold = 2, 2, ×10 = 220 Ω ±5%. Use the 3D resistor on this page to practise.",
        ],
      },
    ],
    widget: "resistor",
    keyPoints: ["V = I × R", "P = I²R: check power ratings", "Colour code: digit, digit, multiplier, tolerance"],
    formulas: ["V = I × R", "I = V / R", "P = V² / R"],
    quiz: [
      { q: "What current flows through a 1 kΩ resistor with 5 V across it?", options: ["5 A", "5 mA", "0.2 mA", "200 mA"], answer: 1, explanation: "I = V/R = 5/1000 = 0.005 A = 5 mA." },
      { q: "What are the colours of a 4.7 kΩ ±5% resistor?", options: ["Yellow-Violet-Red-Gold", "Yellow-Violet-Orange-Gold", "Orange-Violet-Red-Gold", "Yellow-Green-Red-Silver"], answer: 0, explanation: "4, 7, ×100 (red) = 4700 Ω; gold = ±5%." },
      { q: "A ¼ W resistor of 100 Ω has 9 V across it. Is it safe?", options: ["Yes, it dissipates 0.09 W", "No, it dissipates 0.81 W", "Yes, it dissipates 0.25 W", "No, it dissipates 9 W"], answer: 1, explanation: "P = V²/R = 81/100 = 0.81 W, over three times the rating." },
      { q: "If you halve the resistance with the same voltage, current…", options: ["Halves", "Doubles", "Stays the same", "Quadruples"], answer: 1, explanation: "I = V/R: halving R doubles I." },
    ],
    labPreset: "divider",
    components: ["resistor", "potentiometer"],
  },
  {
    id: "series-parallel",
    order: 3,
    title: "Series and parallel circuits",
    minutes: 15,
    goal: "Combine resistors and apply Kirchhoff's laws.",
    sections: [
      {
        heading: "Series: one path",
        paragraphs: [
          "Components in series share the same current. Their resistances add: R = R₁ + R₂ + … The supply voltage is shared between them in proportion to their resistance (Kirchhoff's Voltage Law: voltages around a loop sum to zero).",
        ],
      },
      {
        heading: "Parallel: many paths",
        paragraphs: [
          "Components in parallel share the same voltage. Currents through each branch add up to the total (Kirchhoff's Current Law: current into a node equals current out).",
          "Equivalent resistance: 1/R = 1/R₁ + 1/R₂ + … Two equal resistors in parallel give half the value. The equivalent is always smaller than the smallest branch.",
        ],
      },
      {
        heading: "Why it matters",
        paragraphs: [
          "Household wiring is parallel so every appliance gets full mains voltage. Fairy lights wired in series dim when you add more bulbs. Understanding both lets you analyse almost any resistor network.",
        ],
      },
    ],
    widget: "series-parallel",
    keyPoints: ["Series: same current, resistances add", "Parallel: same voltage, conductances add", "KVL and KCL govern every circuit"],
    formulas: ["R_series = R₁ + R₂", "R_parallel = R₁R₂ / (R₁ + R₂)"],
    quiz: [
      { q: "100 Ω and 220 Ω in series give…", options: ["68.75 Ω", "320 Ω", "160 Ω", "22 kΩ"], answer: 1, explanation: "Series resistances add: 100 + 220 = 320 Ω." },
      { q: "Two 1 kΩ resistors in parallel give…", options: ["2 kΩ", "1 kΩ", "500 Ω", "250 Ω"], answer: 2, explanation: "Equal resistors in parallel: R/2 = 500 Ω." },
      { q: "In a parallel circuit, which quantity is the same for every branch?", options: ["Current", "Voltage", "Power", "Resistance"], answer: 1, explanation: "All branches connect between the same two nodes, so they share the voltage." },
      { q: "3 A enters a node, 1 A leaves on one wire. How much leaves on the only other wire?", options: ["1 A", "2 A", "3 A", "4 A"], answer: 1, explanation: "KCL: currents in = currents out, so 3 − 1 = 2 A." },
    ],
    labPreset: "series-parallel",
    components: ["resistor"],
  },
  {
    id: "voltage-divider",
    order: 4,
    title: "Voltage dividers and sensors",
    minutes: 14,
    goal: "Turn a resistance change into a voltage a microcontroller can read.",
    sections: [
      {
        heading: "The divider equation",
        paragraphs: [
          "Two resistors in series across a supply create a node whose voltage is a fixed fraction of the supply: V_out = V_in × R₂ / (R₁ + R₂), where R₂ is the resistor to ground.",
          "Equal resistors give half the supply. A 10 kΩ / 4.7 kΩ divider turns 12 V into about 3.84 V.",
        ],
      },
      {
        heading: "Resistive sensors",
        paragraphs: [
          "Many sensors are variable resistors: LDRs (light), thermistors (temperature), flex sensors and potentiometers (position). Put one in a divider and its resistance change becomes a voltage change.",
          "Microcontrollers read that voltage with an ADC. An Arduino converts 0–5 V to the numbers 0–1023.",
        ],
      },
      {
        heading: "Loading",
        paragraphs: [
          "A divider is only accurate if what you connect to its output draws little current. A load in parallel with R₂ lowers the output. Rule of thumb: the load resistance should be at least 10× R₂, or buffer it with an op-amp.",
        ],
      },
    ],
    widget: "ldr",
    keyPoints: ["V_out = V_in × R₂/(R₁+R₂)", "Resistive sensors + divider = voltage signal", "Loads pull the output down"],
    formulas: ["V_out = V_in × R₂ / (R₁ + R₂)", "ADC = V / V_ref × 1023"],
    quiz: [
      { q: "R₁ = R₂ = 10 kΩ across 9 V. What is V_out?", options: ["9 V", "4.5 V", "3 V", "0 V"], answer: 1, explanation: "Equal resistors split the voltage in half." },
      { q: "An Arduino reads 512 on A0 (5 V reference). The voltage is about…", options: ["1.25 V", "2.5 V", "5 V", "0.5 V"], answer: 1, explanation: "512/1023 × 5 V ≈ 2.5 V." },
      { q: "LDR on top, fixed resistor on the bottom. In brighter light the output…", options: ["Rises", "Falls", "Stays the same", "Goes negative"], answer: 0, explanation: "LDR resistance falls with light, so a larger share of the voltage appears across the bottom resistor." },
      { q: "Connecting a 1 kΩ load across R₂ = 10 kΩ will…", options: ["Barely change V_out", "Lower V_out significantly", "Raise V_out", "Short the supply"], answer: 1, explanation: "1 kΩ ∥ 10 kΩ ≈ 909 Ω, far smaller than R₂, so the output drops a lot." },
    ],
    labPreset: "divider",
    components: ["potentiometer", "ldr-gl5528", "resistor"],
  },
  {
    id: "diodes-leds",
    order: 5,
    title: "Diodes and LEDs",
    minutes: 16,
    goal: "Predict diode behaviour and design LED circuits correctly.",
    sections: [
      {
        heading: "A one-way valve",
        paragraphs: [
          "A diode is a PN junction. Forward biased (anode more positive than cathode), it conducts once the voltage exceeds about 0.6–0.7 V for silicon. Reverse biased, it blocks all but a tiny leakage current.",
          "The current–voltage relationship is exponential (Shockley equation). Above the 'knee', a small increase in voltage causes a large increase in current.",
        ],
      },
      {
        heading: "LEDs emit light",
        paragraphs: [
          "LEDs are diodes made from compound semiconductors. Their forward voltage depends on colour: about 2 V for red and 3 V for blue and white.",
          "Because current rises so steeply, you must never connect an LED directly to a voltage source. A series resistor sets the current: R = (V_supply − V_F) / I.",
        ],
      },
    ],
    widget: "led",
    keyPoints: ["Silicon diode drop ≈ 0.7 V", "LED V_F depends on colour", "Always limit LED current with a resistor"],
    formulas: ["I = I_S(e^(V/nV_T) − 1)", "R = (V_s − V_F) / I_F"],
    quiz: [
      { q: "You need 15 mA through a red LED (V_F = 2 V) from 5 V. Which resistor?", options: ["100 Ω", "200 Ω (use 220 Ω)", "1 kΩ", "No resistor needed"], answer: 1, explanation: "R = (5 − 2)/0.015 = 200 Ω; 220 Ω is the nearest standard value above." },
      { q: "An LED is inserted backwards. What happens?", options: ["It glows dimly", "It glows brighter", "It stays dark", "It flashes"], answer: 2, explanation: "Reverse-biased, it blocks current and stays dark (keep reverse voltage below ~5 V)." },
      { q: "Why does a blue LED need more voltage than a red one?", options: ["It is bigger", "Its photons carry more energy (larger bandgap)", "Blue LEDs have built-in resistors", "It doesn't"], answer: 1, explanation: "Shorter wavelength = higher photon energy = larger bandgap = higher V_F." },
      { q: "A silicon diode is conducting 10 mA. Roughly what voltage is across it?", options: ["0.1 V", "0.7 V", "2 V", "5 V"], answer: 1, explanation: "Silicon junctions drop about 0.6–0.8 V at typical currents." },
    ],
    labPreset: "led-basic",
    components: ["led-red-5mm", "diode-1n4007", "diode-1n4148"],
  },
  {
    id: "capacitors-rc",
    order: 6,
    title: "Capacitors and RC timing",
    minutes: 15,
    goal: "Understand how capacitors store charge and create time delays.",
    sections: [
      {
        heading: "Storing charge",
        paragraphs: [
          "A capacitor is two conductors separated by an insulator. Apply a voltage and charge builds up: Q = C × V. Capacitance is measured in farads; practical values range from picofarads to thousands of microfarads.",
          "A capacitor's voltage cannot change instantly, because that would need infinite current (i = C dV/dt).",
        ],
      },
      {
        heading: "The RC time constant",
        paragraphs: [
          "Charging through a resistor, the voltage rises exponentially: v(t) = V(1 − e^(−t/RC)). After one time constant τ = RC it reaches 63.2%; after 5τ it is above 99%.",
          "10 kΩ × 100 µF gives τ = 1 s. This principle underlies the 555 timer, debounce filters and power-on reset circuits.",
        ],
      },
    ],
    widget: "capacitor",
    keyPoints: ["Q = C × V", "τ = R × C", "63% at 1τ, ~99% at 5τ"],
    formulas: ["τ = RC", "v(t) = V(1 − e^(−t/RC))", "X_C = 1/(2πfC)"],
    quiz: [
      { q: "τ for 47 kΩ and 10 µF is…", options: ["0.047 s", "0.47 s", "4.7 s", "470 s"], answer: 1, explanation: "47 000 × 10 × 10⁻⁶ = 0.47 s." },
      { q: "After one time constant, a charging capacitor reaches about…", options: ["37%", "50%", "63%", "100%"], answer: 2, explanation: "1 − e⁻¹ ≈ 0.632." },
      { q: "A capacitor in steady state with DC applied passes…", options: ["Maximum current", "No current", "Half the current", "Alternating current"], answer: 1, explanation: "Once charged, dV/dt = 0, so i = 0." },
      { q: "Which part of an electrolytic capacitor must go to the more positive side?", options: ["The striped lead", "The longer (+) lead", "Either lead", "The case"], answer: 1, explanation: "The stripe marks the negative lead; the longer lead is positive." },
    ],
    labPreset: "rc-charge",
    components: ["electrolytic-capacitor", "ceramic-capacitor"],
  },
  {
    id: "transistor-switch",
    order: 7,
    title: "Transistors as switches",
    minutes: 18,
    goal: "Use a small control signal to switch a bigger load safely.",
    sections: [
      {
        heading: "Why we need transistors",
        paragraphs: [
          "A microcontroller pin can supply only about 20 mA. Motors, relays and LED strips need far more. A transistor lets the small pin current control a much larger load current.",
        ],
      },
      {
        heading: "The NPN BJT switch",
        paragraphs: [
          "Connect the load between the supply and the collector, and the emitter to ground. A resistor from the control pin into the base sets the base current.",
          "In the active region, I_C ≈ β × I_B. For switching we deliberately provide much more base current than needed, driving the transistor into saturation where V_CE drops to about 0.1–0.3 V and it behaves like a closed switch.",
        ],
      },
      {
        heading: "MOSFETs",
        paragraphs: [
          "A MOSFET is controlled by gate voltage rather than current. A logic-level N-channel MOSFET such as the IRLZ44N switches tens of amps with a 5 V gate signal and milliohm on-resistance.",
          "Inductive loads (relays, motors) need a flyback diode to absorb the voltage spike when switched off.",
        ],
      },
    ],
    widget: "bjt",
    keyPoints: ["I_C ≈ β·I_B in the active region", "Overdrive the base to saturate a switch", "Flyback diodes protect against inductive spikes"],
    formulas: ["I_C = β × I_B", "R_B = (V_in − 0.7) / I_B"],
    quiz: [
      { q: "A relay coil needs 70 mA and β_min = 100. What is the minimum base current?", options: ["0.7 mA", "7 mA", "70 mA", "7 A"], answer: 0, explanation: "I_B = I_C/β = 70/100 = 0.7 mA; in practice use 3–10× more to ensure saturation." },
      { q: "In saturation, V_CE is approximately…", options: ["V_CC", "0.1–0.3 V", "0.7 V always", "Negative"], answer: 1, explanation: "A saturated BJT behaves like a closed switch with a small V_CE(sat)." },
      { q: "Why add a diode across a relay coil?", options: ["To make it switch faster", "To absorb the inductive voltage spike at turn-off", "To reduce coil current", "To indicate status"], answer: 1, explanation: "The collapsing magnetic field generates a large reverse spike that the diode clamps." },
      { q: "Which device is controlled mainly by voltage rather than current?", options: ["BJT", "MOSFET", "Diode", "Resistor"], answer: 1, explanation: "The MOSFET gate is insulated; it responds to gate–source voltage." },
    ],
    labPreset: "transistor-switch",
    components: ["bjt-2n2222a", "bjt-bc547", "mosfet-irlz44n", "relay-5v"],
  },
];

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "beginner",
    title: "Electronics Foundations",
    level: "Beginner",
    description: "From 'what is current?' to switching loads with transistors. Seven interactive lessons, each with a live experiment and a knowledge check.",
    status: "available",
    lessons: BEGINNER,
  },
  {
    id: "intermediate",
    title: "Analog & Embedded Essentials",
    level: "Intermediate",
    description: "Op-amps, filters, timers, regulators and microcontroller interfacing.",
    status: "planned",
    lessons: [],
    plannedTopics: ["Op-amp amplifiers and comparators", "RC and active filters", "555 timer circuits", "Linear regulators and power budgets", "Arduino GPIO, ADC and PWM", "I²C, SPI and UART"],
  },
  {
    id: "advanced",
    title: "Power, Signals & Systems",
    level: "Advanced",
    description: "Switch-mode power, AC analysis, frequency response and IoT system design.",
    status: "planned",
    lessons: [],
    plannedTopics: ["Buck and boost converters", "AC phasors and frequency response", "Sensor signal conditioning", "ESP32 IoT architecture", "PCB design fundamentals"],
  },
  {
    id: "professional",
    title: "Professional Design Practice",
    level: "Professional",
    description: "Design for manufacture, EMC, reliability and semiconductor fundamentals for careers in India's electronics industry.",
    status: "planned",
    lessons: [],
    plannedTopics: ["EMC and grounding", "Thermal design and derating", "Design for manufacturing and test", "Semiconductor fabrication basics", "Embedded firmware architecture"],
  },
];

export const ALL_LESSONS = BEGINNER;
export const getLesson = (id: string) => BEGINNER.find((l) => l.id === id);
