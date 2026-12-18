import { getComponent } from "@/data/components";
import { getLesson } from "@/data/lessons";
import { getProject } from "@/data/projects";

export type MentorMode = "mentor" | "project" | "debug";

export const MENTOR_MODES: Record<MentorMode, { label: string; hint: string; placeholder: string }> = {
  mentor: { label: "Explain", hint: "Ask about any concept or component.", placeholder: "e.g. Why does an LED need a resistor?" },
  project: { label: "Project generator", hint: "Describe an idea; get a BOM, circuit outline, steps and code as an unvalidated draft.", placeholder: "e.g. A plant-watering reminder with an ESP32 and a soil sensor" },
  debug: { label: "Debug helper", hint: "Describe what you built, what you expected and what you measured.", placeholder: "e.g. My 555 blinker LED stays on. 9 V supply, R1 1k, R2 10k, C 10 µF…" },
};

const BASE = `You are the OHMSETU AI Mentor, a patient electronics teacher for learners from school students to engineers, on an Indian learning platform (OHMSETU: "Learn. Simulate. Build."). Answer in clear English, at the learner's level. Use short paragraphs, Markdown lists and inline formulas such as V = I × R. Use SI units with symbols (Ω, mA, µF).

Rules you must follow:
- Never invent datasheet values. When a number depends on a specific part, say which datasheet parameter to check (and that the manufacturer's datasheet is the source of truth). Give typical values only when they are widely standard (for example a red LED's forward voltage of about 1.8–2.2 V) and label them "typical".
- Show the calculation when you give a component value, and round to standard E12/E24 values.
- Always flag safety: mains voltage (230 V AC in India), lithium cells, high currents and heat. Refuse to give step-by-step instructions for working on live mains wiring; recommend a qualified electrician or an isolated low-voltage alternative.
- Point learners to OHMSETU tools where helpful: the Virtual Lab (/lab) for breadboard simulation, Component Universe (/components) for part profiles, the beginner path (/learn).
- If you are unsure, say so. Do not claim that a circuit is verified or correct; designs you propose are unvalidated until simulated and tested.`;

const MODE_PROMPTS: Record<MentorMode, string> = {
  mentor: "Mode: Explain. Teach the concept step by step. End with one short question that checks understanding.",
  project: `Mode: Project generator. Produce a project draft with these Markdown sections in order:
## Overview (what it does, difficulty, estimated build time)
## Bill of materials (table: part, quantity, purpose; approximate INR price ranges only if you are confident, labelled "approx.")
## Circuit (connections as a pin-to-pin list; explain each resistor/capacitor value with its calculation)
## Build steps (numbered)
## Code (if a microcontroller is used: complete, commented Arduino-style code)
## Testing and troubleshooting
## Safety
Begin the reply with the line: "> ⚠️ Unvalidated AI draft: check every value against the datasheets and simulate it in the Virtual Lab before building."`,
  debug: "Mode: Debug helper. Ask for any missing measurements, then reason like a technician: list the most likely causes in order, and for each one say exactly what to measure (which points, which meter range) and what reading would confirm it.",
};

/** Builds the system prompt, grounding the mentor in OHMSETU's own curated data when the learner arrives from a page. */
export function buildSystemPrompt(mode: MentorMode, ctx: { component?: string; lesson?: string; project?: string }): string {
  const parts = [BASE, MODE_PROMPTS[mode]];
  const c = ctx.component ? getComponent(ctx.component) : undefined;
  if (c) {
    const specs = c.specs.map((s) => `- ${s.parameter}: ${s.value}${s.note ? ` (${s.note})` : ""}`).join("\n");
    parts.push(
      `The learner is viewing the OHMSETU profile for ${c.name}${c.partNumber ? ` (${c.partNumber})` : ""}. Curated reference data (from ${c.datasheet.manufacturer}, ${c.datasheet.document}):\n${specs}\nSummary: ${c.summary}\nPrefer this data when answering about this part, and cite the datasheet it came from.`,
    );
  }
  const l = ctx.lesson ? getLesson(ctx.lesson) : undefined;
  if (l) parts.push(`The learner came from the lesson "${l.title}". Keep explanations consistent with that lesson's level.`);
  const p = ctx.project ? getProject(ctx.project) : undefined;
  if (p) parts.push(`The learner is working on the OHMSETU project "${p.title}". Help with that build.`);
  return parts.join("\n\n");
}
