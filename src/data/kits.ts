import { LEARNING_PATHS, type LearningPath } from "./lessons";

export interface KitItem {
  item: string;
  qty: number;
  spec: string;
  /** What the learner uses it for */
  use: string;
  component?: string; // slug in Component Universe
}

/**
 * How a kit can be bought. Works for kits sold by OHMSETU (url = payment page) and for kits sold by a
 * partner (url = their product page). Only add one with a real price and a working link: until then the
 * site says the kit is not on sale yet and shows no price.
 */
export interface KitOffer {
  seller: string;
  priceInr: number;
  url: string;
}

export interface Kit {
  /** Same id as the learning path the kit belongs to */
  slug: string;
  name: string;
  tagline: string;
  summary: string;
  groups: Array<{ title: string; items: KitItem[] }>;
  /** Projects this kit completes, together with the kits before it */
  projects: string[];
  /** Needed, but not in the box */
  alsoNeeded: string[];
  offer?: KitOffer;
}

export const KITS: Kit[] = [
  {
    slug: "beginner",
    name: "Foundations Kit",
    tagline: "Your first real circuits",
    summary: "Everything on the bench for the seven Foundations lessons and all four beginner projects, from one LED to an Arduino temperature alarm.",
    groups: [
      {
        title: "Tools and board",
        items: [
          { item: "Digital multimeter", qty: 1, spec: "DC voltage, DC current, resistance and continuity", use: "Check every calculation against a real reading" },
          { item: "Arduino Uno R3 (or compatible)", qty: 1, spec: "ATmega328P, with USB cable", use: "Night light and temperature alarm; its 5V pin also powers the lesson circuits", component: "arduino-uno-r3" },
          { item: "Breadboard", qty: 1, spec: "830 tie-points", use: "Build without soldering" },
          { item: "Jumper wires", qty: 60, spec: "20 each: male–male, male–female, female–female", use: "Connections" },
          { item: "9 V battery snap", qty: 1, spec: "Bare wire ends", use: "Powers the 555 blinker" },
        ],
      },
      {
        title: "Resistors and capacitors",
        items: [
          { item: "Resistor assortment, ¼ W", qty: 100, spec: "10 each: 100 Ω, 150 Ω, 220 Ω, 330 Ω, 470 Ω, 1 kΩ, 4.7 kΩ, 10 kΩ, 47 kΩ, 100 kΩ", use: "Ohm's law, series and parallel, dividers, LED current", component: "resistor" },
          { item: "Potentiometer 10 kΩ", qty: 2, spec: "Linear, breadboard-friendly", use: "Variable dividers and dimming", component: "potentiometer" },
          { item: "Electrolytic capacitors", qty: 6, spec: "2 each: 10 µF, 47 µF, 100 µF; 25 V", use: "RC timing and the 555 blinker", component: "electrolytic-capacitor" },
          { item: "Ceramic capacitors", qty: 10, spec: "5 each: 10 nF, 100 nF", use: "Decoupling and the 555 control pin", component: "ceramic-capacitor" },
        ],
      },
      {
        title: "Semiconductors and ICs",
        items: [
          { item: "LEDs, 5 mm", qty: 20, spec: "5 each: red, green, yellow, white", use: "Indicators; compare forward voltages", component: "led-red-5mm" },
          { item: "1N4007 diode", qty: 4, spec: "DO-41", use: "Rectifying and flyback protection", component: "diode-1n4007" },
          { item: "1N4148 diode", qty: 4, spec: "Small-signal", use: "Diode lesson", component: "diode-1n4148" },
          { item: "BC547 NPN transistor", qty: 4, spec: "TO-92", use: "Buzzer driver in the temperature alarm", component: "bjt-bc547" },
          { item: "2N2222A NPN transistor", qty: 4, spec: "Through-hole", use: "Transistor switch lesson", component: "bjt-2n2222a" },
          { item: "IRLZ44N MOSFET", qty: 1, spec: "TO-220, logic level", use: "Switching bigger loads", component: "mosfet-irlz44n" },
          { item: "NE555 timer", qty: 2, spec: "DIP-8", use: "LED blinker project", component: "ne555" },
        ],
      },
      {
        title: "Sensors, switches and outputs",
        items: [
          { item: "LDR (GL5528)", qty: 2, spec: "Light-dependent resistor", use: "Divider lesson and night light", component: "ldr-gl5528" },
          { item: "LM35DZ temperature sensor", qty: 1, spec: "TO-92", use: "Over-temperature alarm", component: "lm35" },
          { item: "Push buttons", qty: 4, spec: "Tactile, through-hole", use: "Inputs and the push-button circuit", component: "tactile-switch" },
          { item: "Relay module, 5 V", qty: 1, spec: "Single channel, driver and flyback diode on board, input rated for 3.3 V logic", use: "Low-voltage load switching; reused in the irrigation project", component: "relay-5v" },
          { item: "Active buzzer, 5 V", qty: 1, spec: "About 30 mA", use: "Alarm sound" },
        ],
      },
    ],
    projects: ["first-led-circuit", "ne555-led-blinker", "arduino-night-light", "lm35-temperature-alarm"],
    alsoNeeded: ["A computer with a USB port for the Arduino projects", "A 9 V battery for the 555 blinker"],
  },
  {
    slug: "intermediate",
    name: "Analog & Embedded Kit",
    tagline: "Amplify, regulate and connect",
    summary: "Op-amps, regulators, serial-bus modules and an ESP32, plus the parts for the smart irrigation project.",
    groups: [
      {
        title: "Analog and power",
        items: [
          { item: "LM358 dual op-amp", qty: 2, spec: "DIP-8", use: "Amplifiers, comparators and active filters", component: "lm358" },
          { item: "LM7805 regulator", qty: 1, spec: "TO-220", use: "Fixed 5 V supplies and power budgets", component: "lm7805" },
          { item: "LM317 regulator", qty: 1, spec: "TO-220", use: "Adjustable supplies", component: "lm317" },
          { item: "1N4733A zener diode", qty: 2, spec: "5.1 V", use: "Voltage references and clamps", component: "zener-1n4733a" },
          { item: "Film capacitor set", qty: 10, spec: "5 each: 10 nF, 100 nF", use: "RC and active filters" },
          { item: "74HC00 quad NAND", qty: 1, spec: "DIP-14", use: "Build other gates from NAND", component: "74hc00" },
        ],
      },
      {
        title: "Microcontroller and buses",
        items: [
          { item: "ESP32 DevKit", qty: 1, spec: "ESP32-WROOM-32E, with USB cable", use: "Wi-Fi projects", component: "esp32-wroom-32e" },
          { item: "16×2 LCD with I²C backpack", qty: 1, spec: "5 V", use: "Learn I²C with something you can see" },
          { item: "microSD card module", qty: 1, spec: "SPI", use: "Learn SPI by logging data" },
          { item: "Logic level converter", qty: 1, spec: "4 channel, 3.3 V ↔ 5 V", use: "Connect the Uno and ESP32 safely over UART" },
        ],
      },
      {
        title: "Sensors and irrigation parts",
        items: [
          { item: "DHT22 / AM2302", qty: 1, spec: "Temperature and humidity", use: "Irrigation monitor", component: "dht22" },
          { item: "HC-SR04 ultrasonic sensor", qty: 1, spec: "5 V", use: "Distance and tank level", component: "hc-sr04" },
          { item: "Capacitive soil moisture sensor", qty: 1, spec: "Analog output, v1.2", use: "Irrigation monitor" },
          { item: "Mini submersible DC pump", qty: 1, spec: "3–6 V DC, about 100–200 mA, with 1 m silicone tube", use: "Irrigation monitor" },
        ],
      },
    ],
    projects: ["esp32-smart-irrigation"],
    alsoNeeded: ["The Foundations Kit, or your own breadboard, wires, resistors, relay module, Arduino Uno and multimeter", "A 5 V, 2 A USB adapter for the ESP32 and pump", "A microSD card for data logging"],
  },
  {
    slug: "advanced",
    name: "Power & Systems Kit",
    tagline: "Converters, signals and IoT",
    summary: "Switch-mode converters, a signal generator, measurement parts and a second ESP32 for multi-node systems.",
    groups: [
      {
        title: "Power conversion",
        items: [
          { item: "Buck converter module", qty: 1, spec: "LM2596, adjustable", use: "Step voltage down and measure efficiency" },
          { item: "Boost converter module", qty: 1, spec: "MT3608, adjustable", use: "Step voltage up and measure efficiency" },
          { item: "Current and power sensor module", qty: 2, spec: "INA219, I²C", use: "Measure converter input and output together" },
          { item: "Power inductor 100 µH", qty: 2, spec: "Through-hole, rated 1 A or more", use: "Inductor ripple and LC filters", component: "inductor" },
          { item: "1N5819 Schottky diode", qty: 4, spec: "DO-41", use: "Compare losses with a 1N4007" },
        ],
      },
      {
        title: "Signals and sensing",
        items: [
          { item: "Signal generator module", qty: 1, spec: "AD9833, SPI; sine, triangle and square", use: "Sweep filters and plot their frequency response" },
          { item: "MCP6002 dual op-amp", qty: 2, spec: "DIP-8, rail-to-rail", use: "Condition sensor signals for a 3.3 V ADC" },
          { item: "Load cell with HX711 module", qty: 1, spec: "5 kg bar type", use: "Amplify and digitise a bridge sensor" },
          { item: "NTC thermistor 10 kΩ", qty: 2, spec: "At 25 °C", use: "Linearise and calibrate a sensor" },
        ],
      },
      {
        title: "IoT and PCB",
        items: [
          { item: "ESP32 DevKit", qty: 1, spec: "ESP32-WROOM-32E", use: "A second node, to build a system rather than a gadget", component: "esp32-wroom-32e" },
          { item: "Perfboard", qty: 3, spec: "Double-sided, plated holes, 2.54 mm pitch", use: "Move a design off the breadboard" },
          { item: "Pin headers and screw terminals", qty: 10, spec: "5 header strips, 5 two-way terminals", use: "Connectors for your boards" },
        ],
      },
    ],
    projects: [],
    alsoNeeded: ["The Foundations and Analog & Embedded kits, or equivalent parts", "A soldering iron, solder and eye protection", "A low-voltage DC bench supply or adapter for the converter experiments"],
  },
  {
    slug: "professional",
    name: "Design Practice Kit",
    tagline: "Measure, debug and design for production",
    summary: "An ARM Cortex-M board with a debugger, a logic analyser, and surface-mount, thermal and noise-suppression parts.",
    groups: [
      {
        title: "Firmware and debugging",
        items: [
          { item: "STM32 Nucleo-64 board", qty: 1, spec: "NUCLEO-F401RE, ST-LINK debugger on board, with USB cable", use: "Firmware architecture with breakpoints and real debugging" },
          { item: "USB logic analyser", qty: 1, spec: "8 channel, with probe clips", use: "Inspect I²C, SPI and UART timing" },
        ],
      },
      {
        title: "Noise and thermal",
        items: [
          { item: "Ferrite beads and clip-on cores", qty: 12, spec: "10 through-hole beads, 2 cable cores", use: "See the effect of noise suppression" },
          { item: "Common-mode choke", qty: 1, spec: "Through-hole, low-voltage use", use: "Common-mode versus differential noise" },
          { item: "TO-220 heatsinks and thermal pads", qty: 2, spec: "With insulating pads and screws", use: "Compare a regulator with and without cooling" },
          { item: "K-type thermocouple module", qty: 1, spec: "MAX6675, SPI, with probe", use: "Measure temperature rise for derating" },
        ],
      },
      {
        title: "Surface mount and test",
        items: [
          { item: "SMD soldering practice board", qty: 2, spec: "0805, 0603 and SOIC, with parts", use: "Understand assembly before designing for it" },
          { item: "SMD resistor and capacitor book", qty: 1, spec: "0805, common values", use: "Prototype surface-mount designs" },
          { item: "Test points and pogo pins", qty: 20, spec: "10 of each", use: "Build a simple test fixture" },
          { item: "ESD-safe tweezers", qty: 1, spec: "Fine tip", use: "Handle small parts" },
        ],
      },
    ],
    projects: [],
    alsoNeeded: ["Parts from the earlier kits, or equivalent", "A temperature-controlled soldering iron, solder, flux and eye protection", "Access to an oscilloscope is recommended for the noise experiments"],
  },
];

export const getKit = (slug: string) => KITS.find((k) => k.slug === slug);
export const kitForProject = (projectSlug: string) => KITS.find((k) => k.projects.includes(projectSlug));

export function kitPath(kit: Kit): LearningPath {
  const path = LEARNING_PATHS.find((p) => p.id === kit.slug);
  if (!path) throw new Error(`Kit "${kit.slug}" has no learning path`);
  return path;
}

export const kitItems = (kit: Kit) => kit.groups.flatMap((g) => g.items);

/** Plain-text parts list, for a shop counter or a message. */
export function kitPartsList(kit: Kit): string {
  const groups = kit.groups.map((g) => [g.title, ...g.items.map((i) => `- ${i.qty} × ${i.item} (${i.spec})`)].join("\n"));
  return [`OHMSETU ${kit.name} (${kitPath(kit).level})`, ...groups, ["Also needed", ...kit.alsoNeeded.map((a) => `- ${a}`)].join("\n")].join("\n\n");
}
