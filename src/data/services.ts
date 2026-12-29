export type ServiceId = "student-projects" | "ideation" | "circuit-design" | "pcb-design" | "3d-printing" | "software";

export interface Service {
  id: ServiceId;
  name: string;
  tagline: string;
  summary: string;
  /** What the work can cover */
  covers: string[];
  /** What helps us get started */
  bring: string;
}

export const SERVICES: Service[] = [
  {
    id: "student-projects",
    name: "School and engineering projects",
    tagline: "Science fair to final year",
    summary: "Guidance for school models, mini projects and final-year engineering projects, so you finish with something that works and that you can explain yourself.",
    covers: ["Choosing a topic that fits your level", "Circuit, code and build guidance", "Debugging a project that is stuck", "Understanding your project for a demo or viva"],
    bring: "Your class or semester, the topic if you have one, and your deadline.",
  },
  {
    id: "ideation",
    name: "Ideation",
    tagline: "Shape a rough idea",
    summary: "Turn “I want something that does this” into a clear plan: what it must do, how it could work and what to build first.",
    covers: ["Requirements in plain language", "Comparing possible approaches", "Block diagram", "First list of key parts"],
    bring: "The problem you want to solve. A sketch or a voice note is enough.",
  },
  {
    id: "circuit-design",
    name: "Schematic and circuit design",
    tagline: "From blocks to a real circuit",
    summary: "A readable schematic with parts chosen from their datasheets and the design maths to back them up.",
    covers: ["Schematic drawing", "Component selection", "Calculations and simulation where they help", "Bill of materials"],
    bring: "What goes in, what comes out, and how it will be powered.",
  },
  {
    id: "pcb-design",
    name: "PCB design",
    tagline: "From schematic to board",
    summary: "Board layout for your circuit, ready to send to a PCB manufacturer.",
    covers: ["Footprints and placement", "Routing and design-rule checks", "Gerber and drill files", "Board size matched to the enclosure"],
    bring: "A schematic, or the circuit we design with you, plus any size limits.",
  },
  {
    id: "3d-printing",
    name: "3D design and printing",
    tagline: "Give it a body",
    summary: "Enclosures, mounts and mechanical parts, modelled around your electronics and 3D printed.",
    covers: ["3D modelling", "Enclosures for boards, displays and connectors", "Brackets, knobs and mounts", "3D printed parts"],
    bring: "Dimensions, photos or the parts that must fit inside.",
  },
  {
    id: "software",
    name: "Software and apps",
    tagline: "Make it smart",
    summary: "The code that runs your device, and the app or web page people use to control it.",
    covers: ["Arduino and ESP32 firmware", "Mobile and web apps", "Dashboards for sensor data", "Connecting devices to the internet"],
    bring: "What the user should see and do, and the hardware if it already exists.",
  },
];

/**
 * The journey from a real problem to a working solution, in Joy's order.
 * `links` show where our services, lessons and kits come in.
 */
export interface JourneyStep {
  title: string;
  description: string;
  links: Array<{ href: string; label: string }>;
}

export const JOURNEY: JourneyStep[] = [
  { title: "Problem", description: "Start with a real need: who has it, and what goes wrong today.", links: [] },
  { title: "Research", description: "Study what already exists, and set the limits: cost, size and power.", links: [] },
  { title: "Ideation", description: "List different ways to solve it, then pick the one to build.", links: [{ href: "/services#ideation", label: "Help with ideas" }] },
  {
    title: "Creativity",
    description: "Turn the idea into a design you can build.",
    links: [
      { href: "/services#circuit-design", label: "Circuit" },
      { href: "/services#pcb-design", label: "PCB" },
      { href: "/services#3d-printing", label: "3D design" },
      { href: "/services#software", label: "Software" },
    ],
  },
  {
    title: "Knowledge and kits",
    description: "Learn the skills it needs and get the parts together.",
    links: [
      { href: "/learn", label: "Lessons" },
      { href: "/kits", label: "Kits" },
      { href: "/lab", label: "Virtual Lab" },
    ],
  },
  { title: "Solution", description: "Build it, test it and improve it until it solves the problem.", links: [] },
];
