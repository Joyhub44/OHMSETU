/**
 * School and college workshops.
 *
 * `sessions` holds confirmed dates only. Leave it empty until a date and place are fixed:
 * the site then says "Dates to be announced". Remove a session once it is over.
 */
export interface WorkshopSession {
  /** ISO date, YYYY-MM-DD */
  date: string;
  place: string;
}

export interface Workshop {
  id: "school" | "college";
  name: string;
  audience: string;
  summary: string;
  topics: string[];
  /** Pages on OHMSETU to try before the workshop */
  tryFirst: Array<{ href: string; label: string }>;
  sessions: WorkshopSession[];
}

export const WORKSHOPS: Workshop[] = [
  {
    id: "school",
    name: "School workshops",
    audience: "For school students and teachers",
    summary: "A hands-on first step into electronics: build simple circuits, see why they work and take the curiosity home.",
    topics: ["Voltage, current and resistance by experiment", "First LED circuit on a breadboard", "Reading resistor colour codes", "Sensors and simple automatic circuits"],
    tryFirst: [
      { href: "/projects/first-led-circuit", label: "Your first LED circuit" },
      { href: "/play/color-code-sprint", label: "Colour code game" },
    ],
    sessions: [],
  },
  {
    id: "college",
    name: "College workshops",
    audience: "For diploma and engineering students",
    summary: "From classroom theory to a working prototype: microcontrollers, circuit design and the steps behind a real product.",
    topics: ["Arduino and ESP32 with sensors", "From schematic to PCB layout", "3D design for enclosures", "Planning a mini or final-year project"],
    tryFirst: [
      { href: "/projects/esp32-smart-irrigation", label: "ESP32 smart irrigation monitor" },
      { href: "/lab", label: "Virtual Lab" },
    ],
    sessions: [],
  },
];
