import Link from "next/link";
import { Bot, Bug, Lightbulb, ShieldCheck, Sparkles } from "lucide-react";
import { Badge, ButtonLink } from "@/components/ui/primitives";

const FEATURES = [
  { icon: Lightbulb, title: "Explain anything", desc: "Ask why, not just what. Answers at your level, with the maths shown and links to the right lesson or component." },
  { icon: Sparkles, title: "AI Project Generator", desc: "Describe an idea and get a parts list, wiring plan, build steps and code, clearly marked as an unvalidated draft to check and simulate." },
  { icon: Bug, title: "Debug helper", desc: "Describe what you built and what you measured; the mentor reasons like a technician and tells you exactly what to probe next." },
  { icon: ShieldCheck, title: "Grounded and safe", desc: "Uses OHMSETU's datasheet-referenced component data, flags mains and battery hazards, and never claims a design is verified." },
];

export function MentorComingSoon() {
  return (
    <div className="space-y-8">
      <div className="card flex flex-col items-center p-8 text-center">
        <Bot className="h-12 w-12 text-cyan-ohm" aria-hidden />
        <Badge tone="warn">Coming soon</Badge>
        <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-heading">The AI Mentor is on its way</h2>
        <p className="mt-2 max-w-2xl text-muted">
          We&apos;re preparing an AI tutor that knows OHMSETU&apos;s components, lessons and projects. Until it launches, everything else on OHMSETU is free to use.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {FEATURES.map((f) => (
          <div key={f.title} className="card p-5">
            <f.icon className="h-6 w-6 text-cyan-ohm" aria-hidden />
            <p className="mt-3 font-semibold text-heading">{f.title}</p>
            <p className="mt-1 text-sm text-muted">{f.desc}</p>
          </div>
        ))}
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
