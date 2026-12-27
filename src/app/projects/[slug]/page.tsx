import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, FlaskConical, Lightbulb, Wrench } from "lucide-react";
import { PRICE_NOTE, PROJECTS, getProject } from "@/data/projects";
import { kitForProject } from "@/data/kits";
import { getComponent } from "@/data/components";
import { Badge, Container } from "@/components/ui/primitives";
import { CodeBlock } from "@/components/ui/CodeBlock";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  return p ? { title: p.title, description: p.summary } : {};
}

function H2({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-3 font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-ohm/15 font-mono text-sm text-cyan-ohm">{n}</span>
      {children}
    </h2>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const kit = kitForProject(p.slug);
  const [lo, hi] = p.bom.reduce(([a, b], i) => [a + i.inr[0] * i.qty, b + i.inr[1] * i.qty], [0, 0]);

  return (
    <article>
      <section className="border-b border-line/60 bg-circuit">
        <Container className="py-12">
          <nav className="text-xs text-muted"><Link href="/projects" className="hover:text-cyan-ohm">Project Studio</Link> / {p.category}</nav>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="muted">{p.category}</Badge>
            <Badge tone={p.difficulty === "Beginner" ? "emerald" : "cyan"}>{p.difficulty}</Badge>
            <Badge tone="muted"><Clock className="h-3 w-3" aria-hidden /> {p.duration}</Badge>
          </div>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-heading sm:text-5xl">{p.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{p.summary}</p>
          {p.labPreset && (
            <Link href={`/lab?preset=${p.labPreset}`} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-ohm px-4 py-2.5 text-sm font-semibold text-on-accent hover:opacity-90">
              <FlaskConical className="h-4 w-4" aria-hidden /> Simulate in the Virtual Lab
            </Link>
          )}
        </Container>
      </section>

      <Container className="max-w-4xl space-y-14 py-12">
        <section>
          <H2 n={1}>Overview & real-world application</H2>
          <p className="mt-3 text-muted">{p.application}</p>
          <h3 className="mt-6 font-semibold text-heading">Learning objectives</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {p.objectives.map((o) => (
              <li key={o} className="flex gap-2 text-sm text-ink"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-cyan-ohm" aria-hidden />{o}</li>
            ))}
          </ul>
        </section>

        <section>
          <H2 n={2}>Bill of materials</H2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-navy-850 text-xs uppercase tracking-wider text-muted">
                <tr><th className="px-4 py-2.5">Item</th><th className="px-4 py-2.5">Qty</th><th className="px-4 py-2.5">Specification</th><th className="px-4 py-2.5 text-right">Est. ₹ / unit</th></tr>
              </thead>
              <tbody>
                {p.bom.map((b) => {
                  const comp = b.component ? getComponent(b.component) : undefined;
                  return (
                    <tr key={b.item} className="border-t border-line/60">
                      <td className="px-4 py-2.5 text-ink">{comp ? <Link href={`/components/${comp.slug}`} className="text-cyan-ohm hover:underline">{b.item}</Link> : b.item}</td>
                      <td className="px-4 py-2.5 font-mono">{b.qty}</td>
                      <td className="px-4 py-2.5 text-muted">{b.spec}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{b.inr[0]}–{b.inr[1]}</td>
                    </tr>
                  );
                })}
                <tr className="border-t border-line bg-navy-850/60 font-semibold">
                  <td className="px-4 py-2.5" colSpan={3}>Estimated total</td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-ohm">₹{lo}–₹{hi}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">{PRICE_NOTE}</p>
          {kit && (
            <p className="mt-3 text-sm text-muted">
              The parts for this project are listed in the <Link href={`/kits/${kit.slug}`} className="font-semibold text-cyan-ohm hover:underline">{kit.name}</Link>, with anything you need to add.
            </p>
          )}
        </section>

        <section>
          <H2 n={3}>Connections</H2>
          <p className="mt-2 text-sm text-muted">Wire-by-wire connection list. Rendered schematics arrive with the schematic editor (Phase 3).</p>
          <ul className="mt-4 divide-y divide-line/60 rounded-xl border border-line">
            {p.connections.map((c) => (
              <li key={c.from + c.to} className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:gap-3">
                <span className="font-mono text-cyan-bright">{c.from}</span>
                <ArrowRight className="hidden h-4 w-4 text-muted sm:block" aria-hidden />
                <span className="text-ink">{c.to}</span>
                {c.note && <span className="text-xs text-muted sm:ml-auto">{c.note}</span>}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <H2 n={4}>Design calculations & simulation</H2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {p.designMath.map((d) => (
              <div key={d.label} className="card p-4">
                <p className="text-xs uppercase tracking-wider text-muted">{d.label}</p>
                <p className="mt-1 font-mono text-sm text-cyan-bright">{d.value}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-xl border border-line bg-navy-900/60 p-4 text-sm text-muted"><FlaskConical className="mr-2 inline h-4 w-4 text-emerald-ohm" aria-hidden />{p.simulationNote}</p>
        </section>

        <section>
          <H2 n={5}>Step-by-step construction</H2>
          <ol className="mt-4 space-y-3">
            {p.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-cyan-ohm/40 font-mono text-xs text-cyan-ohm">{i + 1}</span>
                <p className="pt-0.5 text-ink">{s}</p>
              </li>
            ))}
          </ol>
        </section>

        {p.code && (
          <section>
            <H2 n={6}>Source code</H2>
            <div className="mt-4">
              <CodeBlock filename={p.code.filename} code={p.code.source} />
            </div>
            <h3 className="mt-6 font-semibold text-heading">How the code works</h3>
            <ul className="mt-2 space-y-2 text-sm text-muted">
              {p.code.explanation.map((e) => (
                <li key={e} className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-cyan-ohm" aria-hidden />{e}</li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <H2 n={p.code ? 7 : 6}>Expected results</H2>
          <ul className="mt-3 space-y-1 text-ink">
            {p.expected.map((e) => <li key={e}>✓ {e}</li>)}
          </ul>
        </section>

        <section>
          <H2 n={p.code ? 8 : 7}>Troubleshooting</H2>
          <div className="mt-4 space-y-3">
            {p.troubleshooting.map((t) => (
              <div key={t.problem} className="rounded-xl border border-line bg-navy-900/50 p-4">
                <p className="flex items-center gap-2 font-semibold text-warn"><Wrench className="h-4 w-4" aria-hidden />{t.problem}</p>
                <p className="mt-1 text-sm text-muted">{t.fix}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <H2 n={p.code ? 9 : 8}>Possible improvements</H2>
          <ul className="mt-3 space-y-2">
            {p.improvements.map((i) => (
              <li key={i} className="flex gap-2 text-sm text-ink"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-emerald-ohm" aria-hidden />{i}</li>
            ))}
          </ul>
        </section>

        <p className="rounded-xl border border-warn/30 bg-warn/5 p-4 text-sm text-warn">
          Safety: these projects use low-voltage DC. Never connect breadboard circuits to mains (230 V AC) without proper training, enclosures and supervision.
        </p>
      </Container>
    </article>
  );
}
