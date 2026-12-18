import type { Metadata } from "next";
import { AI_MENTOR_ENABLED } from "@/lib/features";
import Link from "next/link";
import { Clock, Sparkles } from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { Badge, Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Project Studio", description: "Practical electronics projects with BOMs, wiring, code and troubleshooting." };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Module D · Project Studio"
        title={<>From first LED to <span className="text-gradient">smart farms</span>.</>}
        description="Complete, buildable projects with bills of materials in rupees, wiring tables, firmware, design calculations and troubleshooting."
      />
      <Container className="py-10">
        <div className="card mb-8 flex flex-col gap-4 border-cyan-ohm/40 p-6 sm:flex-row sm:items-center">
          <Sparkles className="h-8 w-8 shrink-0 text-cyan-ohm" aria-hidden />
          <div className="flex-1">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-heading">Have your own idea? {!AI_MENTOR_ENABLED && <span className="ml-2 align-middle text-xs font-medium text-warn">Coming soon</span>}</h2>
            <p className="text-sm text-muted">The AI Project Generator will let you describe it and get an architecture, BOM, wiring plan and firmware draft to refine. Drafts are clearly marked as unvalidated.</p>
          </div>
          {AI_MENTOR_ENABLED ? (
            <Link href="/mentor?mode=project" className="rounded-xl bg-cyan-ohm px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-cyan-bright">
              Generate a project
            </Link>
          ) : (
            <Link href="/mentor" className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-muted hover:text-ink">
              Learn more
            </Link>
          )}
        </div>
        <ul className="grid gap-5 md:grid-cols-2">
          {PROJECTS.map((p) => {
            const [lo, hi] = p.bom.reduce(([a, b], i) => [a + i.inr[0] * i.qty, b + i.inr[1] * i.qty], [0, 0]);
            return (
              <li key={p.slug} className="card card-hover relative flex flex-col p-6">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="muted">{p.category}</Badge>
                  <Badge tone={p.difficulty === "Beginner" ? "emerald" : "cyan"}>{p.difficulty}</Badge>
                  {p.labPreset && <Badge tone="emerald">Simulatable</Badge>}
                </div>
                <h2 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-heading">
                  <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link>
                </h2>
                <p className="mt-2 text-sm text-muted">{p.summary}</p>
                <div className="mt-auto flex items-center gap-4 pt-5 text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden /> {p.duration}</span>
                  <span>≈ ₹{lo}–₹{hi} in parts</span>
                  <span>{p.bom.length} BOM lines</span>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </>
  );
}
