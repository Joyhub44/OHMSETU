/** Knowledge Hub content: glossary, reference tables and safety notes. */

export interface GlossaryTerm {
  term: string;
  definition: string;
  link?: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  { term: "Voltage (V)", definition: "Electrical potential difference between two points, measured in volts. It is the 'push' that drives current.", link: "/learn/voltage-current-charge" },
  { term: "Current (I)", definition: "The rate of flow of electric charge, measured in amperes (A). 1 A = 1 coulomb per second.", link: "/learn/voltage-current-charge" },
  { term: "Resistance (R)", definition: "Opposition to current, measured in ohms (Ω). Related by Ohm's law: V = I × R.", link: "/learn/ohms-law" },
  { term: "Power (P)", definition: "Rate of energy transfer, measured in watts (W). P = V × I = I²R = V²/R." },
  { term: "Ground (GND)", definition: "The reference node that all voltages in a circuit are measured against (0 V by definition)." },
  { term: "Series", definition: "Components connected end to end so the same current flows through each. Resistances add.", link: "/learn/series-parallel" },
  { term: "Parallel", definition: "Components connected across the same two nodes so they share the same voltage. Conductances add.", link: "/learn/series-parallel" },
  { term: "Voltage divider", definition: "Two resistors in series that produce a fraction of the input voltage: Vout = Vin × R2 / (R1 + R2).", link: "/learn/voltage-divider" },
  { term: "Capacitance (C)", definition: "Ability to store charge, measured in farads (F). Q = C × V.", link: "/learn/capacitors-rc" },
  { term: "Time constant (τ)", definition: "τ = R × C. A capacitor charges to about 63.2% of the supply in one τ and is ~99% charged after 5τ.", link: "/learn/capacitors-rc" },
  { term: "Inductance (L)", definition: "Property of a coil that opposes changes in current, measured in henries (H). V = L × di/dt." },
  { term: "Forward voltage (V_F)", definition: "Voltage across a conducting diode or LED. Roughly 0.6–0.7 V for silicon diodes and about 1.8–3.3 V for LEDs depending on colour (check the datasheet).", link: "/learn/diodes-leds" },
  { term: "Reverse breakdown", definition: "Reverse voltage at which a diode conducts heavily. Zener diodes are designed to operate here as voltage references." },
  { term: "BJT", definition: "Bipolar junction transistor: a small base current controls a larger collector current (I_C ≈ β × I_B in the active region).", link: "/learn/transistor-switch" },
  { term: "MOSFET", definition: "Field-effect transistor whose gate voltage controls the drain-source channel. Logic-level types switch fully at 4–5 V gate drive." },
  { term: "Saturation (BJT)", definition: "Region where a transistor is switched fully on and V_CE falls to roughly 0.1–0.3 V. Used for switching." },
  { term: "Op-amp", definition: "High-gain differential amplifier. With negative feedback its output works to keep both inputs at the same voltage." },
  { term: "Pull-up / pull-down resistor", definition: "Resistor that holds a digital input at a defined logic level when nothing else drives it." },
  { term: "PWM", definition: "Pulse-width modulation: switching a signal on and off quickly and varying the on-time fraction (duty cycle) to control average power." },
  { term: "ADC", definition: "Analog-to-digital converter: turns a voltage into a number. A 10-bit ADC gives 0–1023." },
  { term: "Datasheet", definition: "The manufacturer's document listing a part's ratings, characteristics and pinout. It is the source of truth for every design value." },
  { term: "Absolute maximum rating", definition: "Limit that must never be exceeded, even briefly. Design with margin below it (derating)." },
  { term: "Decoupling capacitor", definition: "Small capacitor (often 100 nF) placed close to an IC's supply pins to supply fast current spikes and filter noise." },
  { term: "Breadboard", definition: "Solderless prototyping board with internally connected strips. Rows of five holes share a strip; long rails carry power.", link: "/lab" },
  { term: "Multimeter (DMM)", definition: "Instrument that measures voltage (in parallel), current (in series) and resistance (with power off)." },
  { term: "Oscilloscope", definition: "Instrument that plots voltage against time, showing how signals change." },
  { term: "Netlist", definition: "Text description of a circuit listing every component and the nodes it connects. SPICE simulators read netlists." },
  { term: "Tolerance", definition: "Allowed deviation from a component's nominal value, e.g. ±5% for a gold-band resistor." },
  { term: "E-series", definition: "Standard preferred-value series (E12, E24, …) defined by IEC 60063. Values are spaced logarithmically per decade." },
];

export const SI_PREFIXES = [
  { prefix: "giga", symbol: "G", factor: "10⁹" },
  { prefix: "mega", symbol: "M", factor: "10⁶" },
  { prefix: "kilo", symbol: "k", factor: "10³" },
  { prefix: "milli", symbol: "m", factor: "10⁻³" },
  { prefix: "micro", symbol: "µ", factor: "10⁻⁶" },
  { prefix: "nano", symbol: "n", factor: "10⁻⁹" },
  { prefix: "pico", symbol: "p", factor: "10⁻¹²" },
];

export const SAFETY_RULES = [
  "Mains electricity in India is 230 V AC, 50 Hz and can kill. Learn on low-voltage DC (under 12 V) and never open mains-powered equipment while it is plugged in.",
  "Lithium cells can catch fire if short-circuited, over-charged or punctured. Use protected cells and proper chargers.",
  "Electrolytic capacitors are polarised. Reversed or over-voltage capacitors can vent or burst.",
  "Resistors and regulators get hot. Check power dissipation (P = I²R) against the rating.",
  "Always add a current-limiting resistor in series with an LED.",
  "Disconnect power before changing wiring on a breadboard.",
];
