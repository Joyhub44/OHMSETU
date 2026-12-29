"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

interface Goal {
  id: string;
  label: string;
  intro: string;
  steps: Array<{ href: string; title: string; detail: string }>;
}

const GOALS: Goal[] = [
  {
    id: "new",
    label: "I am new to electronics",
    intro: "You need nothing but this browser. Each step takes less than half an hour.",
    steps: [
      { href: "/learn/voltage-current-charge", title: "Take the first lesson", detail: "Voltage, current and charge in plain words" },
      { href: "/lab?preset=led-basic", title: "Light an LED in the Virtual Lab", detail: "The circuit is ready, change it and see what happens" },
      { href: "/projects/first-led-circuit", title: "Build it with real parts", detail: "Parts list, wiring and what to check" },
    ],
  },
  {
    id: "build",
    label: "I want to build something",
    intro: "Every project lists its parts with typical Indian prices, the wiring, the code and common mistakes.",
    steps: [
      { href: "/projects", title: "Choose a project", detail: "From a first LED to a smart irrigation monitor" },
      { href: "/kits", title: "Check the parts", detail: "See which kit covers the project" },
      { href: "/lab", title: "Try the circuit first", detail: "Mistakes cost nothing in the Virtual Lab" },
    ],
  },
  {
    id: "college",
    label: "I have a school or college project",
    intro: "Get an idea working, and understand it well enough to explain it in a demo or viva.",
    steps: [
      { href: "/projects", title: "Look at complete examples", detail: "Design maths, wiring and troubleshooting included" },
      { href: "/components", title: "Pick your components", detail: "Compare up to three parts side by side" },
      { href: "/services#student-projects", title: "Ask us for guidance", detail: "Topic, circuit, code and debugging" },
    ],
  },
  {
    id: "lookup",
    label: "I need to look something up",
    intro: "Press / anywhere on the site to search everything at once.",
    steps: [
      { href: "/components", title: "Find a component", detail: "Pins, ratings, formulas and common mistakes" },
      { href: "/knowledge#calculators", title: "Open a calculator", detail: "Each one shows the formula it uses" },
      { href: "/knowledge#glossary", title: "Check a term", detail: "Short definitions with links to lessons" },
    ],
  },
  {
    id: "product",
    label: "I have an idea for a product",
    intro: "Take the whole journey with us, or only the step you need.",
    steps: [
      { href: "/services#ideation", title: "Shape the idea", detail: "What it must do and what to build first" },
      { href: "/services#pcb-design", title: "Circuit and PCB", detail: "Schematic, parts and a board ready for manufacture" },
      { href: "/services#3d-printing", title: "Enclosure and software", detail: "3D printed body, firmware and app" },
    ],
  },
  {
    id: "teach",
    label: "I teach or run a school",
    intro: "Lessons, games and the lab are free to use in class today.",
    steps: [
      { href: "/workshops", title: "See the workshops", detail: "Planned topics for schools and colleges" },
      { href: "/learn", title: "Follow the lesson path", detail: "Seven lessons, each with an experiment and a quiz" },
      { href: "/play", title: "Run a class game", detail: "The daily challenge is the same for everyone" },
    ],
  },
];

/** Asks a visitor what they came for and gives them three places to go, in order. */
export function GoalFinder() {
  const [id, setId] = useState(GOALS[0].id);
  const goal = GOALS.find((g) => g.id === id)!;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-0">
      <div className="grid content-start gap-1 sm:grid-cols-2 lg:grid-cols-1 lg:pr-8" role="group" aria-label="What brings you here?">
        {GOALS.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={g.id === id}
            aria-controls="goal-steps"
            onClick={() => setId(g.id)}
            className={`flex min-h-12 items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-left font-medium transition-colors ${g.id === id ? "bg-slab text-[#ffffff]" : "text-ink hover:bg-navy-800"}`}
          >
            {g.label}
            <ArrowRight className={`h-4 w-4 shrink-0 ${g.id === id ? "" : "opacity-0"}`} aria-hidden />
          </button>
        ))}
      </div>
      <div id="goal-steps" aria-live="polite" className="lg:border-l lg:border-line lg:pl-10">
        <p className="text-muted">{goal.intro}</p>
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {goal.steps.map((s, i) => (
            <li key={s.href + s.title}>
              <Link href={s.href} className="group flex items-center gap-5 py-4">
                <span className="font-display w-6 text-3xl font-semibold text-cyan-ohm">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-medium text-heading group-hover:underline">{s.title}</span>
                  <span className="block text-sm text-muted">{s.detail}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-cyan-ohm" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
