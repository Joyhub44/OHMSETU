import Link from "next/link";
import { Badge, ButtonLink } from "@/components/ui/primitives";

const FEATURES = [
  { title: "Explain anything", desc: "Ask why, not just what. Answers at your level, with the maths shown and links to the right lesson or component." },
  { title: "AI Project Generator", desc: "Describe an idea and get a parts list, wiring plan, build steps and code, clearly marked as an unvalidated draft to check and simulate." },
  { title: "Debug helper", desc: "Describe what you built and what you measured; the mentor reasons like a technician and tells you exactly what to probe next." },
  { title: "Grounded and safe", desc: "Uses OHMSETU's datasheet-referenced component data, flags mains and battery hazards, and never claims a design is verified." },
];

export function MentorComingSoon() {
  return (
    <div className="space-y-8">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <Badge tone="warn">Coming soon</Badge>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight text-heading">The AI Mentor is on its way</h2>
          <p className="mt-2 text-muted">
            We&apos;re preparing an AI tutor that knows OHMSETU&apos;s components, lessons and projects. Until it launches, everything else on OHMSETU is free to use.
          </p>
        </div>
        <dl className="divide-y divide-line border-y border-line">
          {FEATURES.map((f) => (
            <div key={f.title} className="py-4">
              <dt className="text-lg font-medium text-heading">{f.title}</dt>
              <dd className="mt-1 text-muted">{f.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="card p-6">
        <p className="font-semibold text-heading">Learn right now</p>
        <p className="mt-1 text-sm text-muted">These work today and answer most beginner questions:</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/learn">Beginner lessons</ButtonLink>
          <ButtonLink href="/knowledge" variant="secondary">
            Calculators &amp; glossary
          </ButtonLink>
          <ButtonLink href="/lab" variant="secondary">
            Virtual Lab
          </ButtonLink>
          <ButtonLink href="/projects" variant="secondary">
            Guided projects
          </ButtonLink>
        </div>
        <p className="mt-4 text-xs text-muted">
          Questions about a specific part? Each <Link href="/components" className="text-cyan-ohm hover:underline">component profile</Link> covers its working principle, formulas and common mistakes.
        </p>
      </div>
    </div>
  );
}
