import type { Metadata } from "next";
import { AI_MENTOR_ENABLED } from "@/lib/features";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Bot, CheckCircle2, ExternalLink, FlaskConical, XCircle } from "lucide-react";
import { COMPONENTS, getComponent } from "@/data/components";
import { CATEGORIES } from "@/data/types";
import { PROJECTS } from "@/data/projects";
import { SchematicSymbol } from "@/components/visuals/Symbol";
import { PackageDiagram } from "@/components/visuals/PackageDiagram";
import { ComponentLab } from "@/components/labs/ComponentLab";
import { Badge, Container } from "@/components/ui/primitives";
import { ComponentActions } from "./ComponentActions";

export function generateStaticParams() {
  return COMPONENTS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getComponent(slug);
  return c ? { title: c.name, description: c.summary } : {};
}

const SECTIONS = [
  ["overview", "Overview"],
  ["lab", "Interactive lab"],
  ["package", "Package & pins"],
  ["principle", "How it works"],
  ["specs", "Specifications"],
  ["formulas", "Formulas"],
  ["applications", "Applications"],
  ["mistakes", "Common mistakes"],
  ["circuits", "Circuits & projects"],
] as const;

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getComponent(slug);
  if (!c) notFound();
  const related = c.related.map(getComponent).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const projects = PROJECTS.filter((p) => p.components.includes(c.slug));

  return (
    <article>
      <section className="border-b border-line/60 bg-circuit">
        <Container className="py-10">
          <nav aria-label="Breadcrumb" className="text-xs text-muted">
            <Link href="/components" className="hover:text-cyan-ohm">Component Universe</Link> /{" "}
            <Link href={`/components?category=${c.category}`} className="hover:text-cyan-ohm">{CATEGORIES[c.category].label}</Link>
          </nav>
          <div className="mt-4 grid items-center gap-8 lg:grid-cols-[1fr_320px]">
            <div>
              <div className="flex flex-wrap gap-2">
                <Badge>{CATEGORIES[c.category].label}</Badge>
                <Badge tone={c.level === "Beginner" ? "emerald" : "cyan"}>{c.level}</Badge>
                {c.partNumber && <Badge tone="muted">{c.partNumber}</Badge>}
              </div>
              <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-heading sm:text-5xl">{c.name}</h1>
              <p className="mt-2 text-lg text-cyan-bright">{c.tagline}</p>
              <p className="mt-4 max-w-2xl text-muted">{c.summary}</p>
              <ComponentActions slug={c.slug} name={c.name} />
            </div>
            <div className="card flex flex-col items-center p-6">
              <SchematicSymbol kind={c.symbol} className="h-28 w-56 text-cyan-ohm" />
              <p className="mt-2 text-xs uppercase tracking-widest text-muted">Schematic symbol</p>
            </div>
          </div>
        </Container>
      </section>

      <Container className="grid gap-10 py-10 lg:grid-cols-[200px_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-24 space-y-1 text-sm">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-lg px-3 py-1.5 text-muted hover:bg-navy-800 hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-14">
          <section id="overview" className="prose-ohm">
            <h2>Physical construction</h2>
            <p>{c.construction}</p>
            {c.indiaNote && (
              <p className="rounded-xl border-l-4 border-saffron bg-saffron/5 px-4 py-3 text-sm">
                <strong>In India:</strong> {c.indiaNote}
              </p>
            )}
          </section>

          <section id="lab" aria-labelledby="lab-title">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-emerald-ohm" aria-hidden />
              <h2 id="lab-title" className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Interactive component lab</h2>
            </div>
            <p className="mb-4 mt-1 text-sm text-muted">Each panel shows whether its numbers come from the circuit solver, an analytical formula, or an illustrative animation.</p>
            <ComponentLab lab={c.lab} />
          </section>

          <section id="package">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Package & pin configuration</h2>
            <p className="mb-4 mt-1 text-sm text-muted">{c.package.description}</p>
            <PackageDiagram component={c} />
          </section>

          <section id="principle" className="prose-ohm">
            <h2>Working principle</h2>
            <ol className="ml-5 list-decimal space-y-2">
              {c.workingPrinciple.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </section>

          <section id="specs">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Electrical characteristics</h2>
            <div className="mt-4 overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="bg-navy-850 text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Parameter</th>
                    <th className="px-4 py-2.5 font-medium">Value</th>
                    <th className="px-4 py-2.5 font-medium">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {c.specs.map((s) => (
                    <tr key={s.parameter} className="border-t border-line/60">
                      <td className="px-4 py-2.5 text-ink">{s.parameter}</td>
                      <td className="px-4 py-2.5 font-mono text-cyan-bright">{s.value}</td>
                      <td className="px-4 py-2.5 text-muted">{s.note ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 rounded-xl border border-line bg-navy-900/50 p-4 text-sm">
              <p className="text-muted">
                <span className="font-semibold text-ink">Source:</span> {c.datasheet.manufacturer} — {c.datasheet.document}.{" "}
                {c.datasheet.url && (
                  <a href={c.datasheet.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-ohm hover:underline">
                    Manufacturer site <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                )}
              </p>
              {c.datasheet.note && <p className="mt-1 text-muted">{c.datasheet.note}</p>}
              <p className="mt-1 text-xs text-muted">Values are typical/limit figures summarised for learning. Always design from the latest official datasheet for your exact part and manufacturer.</p>
            </div>
          </section>

          <section id="formulas">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Important formulas</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {c.formulas.map((f) => (
                <div key={f.name} className="card p-4">
                  <p className="text-xs uppercase tracking-wider text-muted">{f.name}</p>
                  <p className="mt-1 font-mono text-lg text-cyan-ohm">{f.expr}</p>
                  <p className="mt-1 text-sm text-muted">{f.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="applications" className="grid gap-4 md:grid-cols-3">
            <div className="card p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-heading">Real-world applications</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {c.applications.map((a) => (
                  <li key={a} className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-cyan-ohm" aria-hidden />{a}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-heading">Advantages</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {c.advantages.map((a) => (
                  <li key={a} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-ohm" aria-hidden />{a}</li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-heading">Limitations</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {c.limitations.map((a) => (
                  <li key={a} className="flex gap-2"><XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden />{a}</li>
                ))}
              </ul>
            </div>
          </section>

          <section id="mistakes">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Common mistakes</h2>
            <ul className="mt-4 space-y-3">
              {c.mistakes.map((m) => (
                <li key={m} className="flex gap-3 rounded-xl border border-warn/30 bg-warn/5 p-4 text-sm text-ink">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" aria-hidden />
                  {m}
                </li>
              ))}
            </ul>
          </section>

          <section id="circuits">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Circuit examples & practical projects</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {c.circuitExamples.map((ex) => (
                <div key={ex.title} className="card p-4">
                  <p className="font-semibold text-heading">{ex.title}</p>
                  <p className="mt-1 text-sm text-muted">{ex.description}</p>
                  {ex.labPreset && (
                    <Link href={`/lab?preset=${ex.labPreset}`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-ohm hover:underline">
                      Open in Virtual Lab <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </div>
              ))}
              {projects.map((p) => (
                <Link key={p.slug} href={`/projects/${p.slug}`} className="card card-hover p-4">
                  <Badge tone="emerald">Project</Badge>
                  <p className="mt-2 font-semibold text-heading">{p.title}</p>
                  <p className="mt-1 text-sm text-muted">{p.summary}</p>
                </Link>
              ))}
            </div>
          </section>

          <section aria-labelledby="related-title">
            <h2 id="related-title" className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Related components</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {related.map((r) => (
                <Link key={r.slug} href={`/components/${r.slug}`} className="card card-hover flex items-center gap-3 px-4 py-3">
                  <SchematicSymbol kind={r.symbol} className="h-8 w-16 text-cyan-ohm" />
                  <span className="text-sm text-ink">{r.name}</span>
                </Link>
              ))}
            </div>
            {AI_MENTOR_ENABLED ? (
              <Link href={`/mentor?topic=${encodeURIComponent(c.name)}&component=${c.slug}`} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-ohm/40 bg-cyan-ohm/10 px-4 py-2.5 text-sm font-semibold text-cyan-ohm hover:bg-cyan-ohm/20">
                <Bot className="h-4 w-4" aria-hidden /> Ask the AI Mentor about the {c.name.split(" (")[0]}
              </Link>
            ) : (
              <Link href="/mentor" className="mt-6 inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm text-muted hover:text-ink">
                <Bot className="h-4 w-4" aria-hidden /> AI Mentor: coming soon
              </Link>
            )}
          </section>
        </div>
      </Container>
    </article>
  );
}
