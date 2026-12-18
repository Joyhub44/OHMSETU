export type CategoryKey =
  | "passive"
  | "semiconductor"
  | "analog"
  | "digital"
  | "power"
  | "microcontroller"
  | "sensor"
  | "electromechanical";

export const CATEGORIES: Record<CategoryKey, { label: string; description: string }> = {
  passive: { label: "Passive components", description: "Resistors, capacitors, inductors and potentiometers that shape current and store energy." },
  semiconductor: { label: "Semiconductors", description: "Diodes, LEDs, transistors and MOSFETs: the devices that switch and amplify." },
  analog: { label: "Analog ICs", description: "Op-amps and timers that process continuous signals." },
  digital: { label: "Digital logic", description: "Logic gates and building blocks of digital systems." },
  power: { label: "Power electronics", description: "Regulators and power devices that convert and control energy." },
  microcontroller: { label: "Microcontrollers", description: "Programmable brains: Arduino-class and ESP32 platforms." },
  sensor: { label: "Sensors & modules", description: "Devices that measure temperature, humidity, light and distance." },
  electromechanical: { label: "Switches & electromechanical", description: "Relays, switches and buttons that connect the physical world." },
};

export type SymbolKey =
  | "resistor"
  | "potentiometer"
  | "capacitor"
  | "capacitor-polarized"
  | "inductor"
  | "diode"
  | "zener"
  | "led"
  | "npn"
  | "nmos"
  | "opamp"
  | "ic"
  | "nand"
  | "regulator"
  | "ldr"
  | "switch"
  | "relay"
  | "sensor"
  | "mcu";

export type PackageKey =
  | "axial"
  | "radial"
  | "disc"
  | "led-5mm"
  | "to-92"
  | "to-220"
  | "do-41"
  | "dip-8"
  | "dip-14"
  | "dip-28"
  | "board"
  | "module"
  | "trimpot"
  | "tactile"
  | "relay";

export type LabKey =
  | "resistor"
  | "potentiometer"
  | "capacitor"
  | "inductor"
  | "diode"
  | "zener"
  | "led"
  | "bjt"
  | "mosfet"
  | "opamp"
  | "timer555"
  | "regulator"
  | "lm317"
  | "logic"
  | "lm35"
  | "ldr"
  | "mcu-pins"
  | "relay"
  | "ultrasonic"
  | "dht"
  | "switch";

export interface Spec {
  parameter: string;
  value: string;
  note?: string;
}

export interface Pin {
  num: string;
  name: string;
  description: string;
}

export interface ComponentProfile {
  slug: string;
  name: string;
  partNumber?: string;
  category: CategoryKey;
  tagline: string;
  summary: string;
  symbol: SymbolKey;
  package: { type: PackageKey; description: string };
  pins: Pin[];
  construction: string;
  workingPrinciple: string[];
  specs: Spec[];
  formulas: { name: string; expr: string; explanation: string }[];
  applications: string[];
  advantages: string[];
  limitations: string[];
  mistakes: string[];
  circuitExamples: { title: string; description: string; labPreset?: string }[];
  related: string[];
  lab: LabKey;
  datasheet: { manufacturer: string; document: string; url?: string; note?: string };
  indiaNote?: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  keywords: string[];
}
