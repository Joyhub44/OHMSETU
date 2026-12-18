import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_LESSONS, getLesson } from "@/data/lessons";
import { getComponent } from "@/data/components";
import { Container } from "@/components/ui/primitives";
import { LessonInteractive, LessonQuiz } from "./LessonClient";

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ lesson: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const { lesson } = await params;
  const l = getLesson(lesson);
  return l ? { title: l.title, description: l.goal } : {};
}

export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const { lesson } = await params;
  const l = getLesson(lesson);
  if (!l) notFound();
  const idx = ALL_LESSONS.findIndex((x) => x.id === l.id);
  const prev = ALL_LESSONS[idx - 1];
  const next = ALL_LESSONS[idx + 1];

  return (
    <article>
      <section className="border-b border-line/60 bg-circuit">
        <Container className="max-w-4xl py-10">
          <nav className="text-xs text-muted"><Link href="/learn" className="hover:text-cyan-ohm">Electronics Foundations</Link> / Lesson {l.order} of {ALL_LESSONS.length}</nav>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-heading sm:text-4xl">{l.title}</h1>
          <p className="mt-2 text-lg text-muted">{l.goal}</p>
          <div className="mt-4 flex gap-1" aria-hidden>
            {ALL_LESSONS.map((x) => (
              <span key={x.id} className={`h-1.5 flex-1 rounded-full ${x.order <= l.order ? "bg-cyan-ohm" : "bg-navy-700"}`} />
            ))}
          </div>
        </Container>
      </section>

      <Container className="max-w-4xl space-y-10 py-10">
        <div className="flex flex-wrap gap-2 text-xs">
          {["Visual", "Interactive", "Practical"].map((m, i) => (
            <a key={m} href={["#learn", "#experiment", "#check"][i]} className="rounded-full border border-line px-3 py-1 text-muted hover:border-cyan-ohm/50 hover:text-ink">{i + 1}. {m}</a>
          ))}
        </div>
        <section id="learn" className="prose-ohm">
          {l.sections.map((s) => (
            <div key={s.heading}>
              <h2>{s.heading}</h2>
              {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
          ))}
          <div className="not-prose mt-6 grid gap-3 sm:grid-cols-2">
            <div className="card p-4">
              <p className="text-xs uppercase tracking-wider text-muted">Key points</p>
              <ul className="mt-2 space-y-1 text-sm text-ink">{l.keyPoints.map((k) => <li key={k}>• {k}</li>)}</ul>
            </div>
            <div className="card p-4">
              <p className="text-xs uppercase tracking-wider text-muted">Formulas</p>
              <ul className="mt-2 space-y-1 font-mono text-sm text-cyan-ohm">{l.formulas.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          </div>
        </section>

        <section id="experiment">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Experiment</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Change the values and watch what happens before you take the knowledge check.</p>
          <LessonInteractive widget={l.widget} />
          {l.labPreset && (
            <Link href={`/lab?preset=${l.labPreset}`} className="mt-4 inline-block text-sm font-semibold text-emerald-ohm hover:underline">
              Build this circuit on the Virtual Lab breadboard →
            </Link>
          )}
        </section>

        <section id="check">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">Knowledge check</h2>
          <LessonQuiz lessonId={l.id} title={l.title} questions={l.quiz} />
        </section>

        <section>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-heading">Components in this lesson</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {l.components.map((s) => {
              const c = getComponent(s);
              return c ? <Link key={s} href={`/components/${s}`} className="rounded-full border border-line px-3 py-1 text-sm text-cyan-ohm hover:border-cyan-ohm/50">{c.name}</Link> : null;
            })}
          </div>
        </section>

        <nav className="flex justify-between border-t border-line pt-6 text-sm" aria-label="Lesson navigation">
          {prev ? <Link href={`/learn/${prev.id}`} className="text-muted hover:text-cyan-ohm">← {prev.title}</Link> : <span />}
          {next ? <Link href={`/learn/${next.id}`} className="text-cyan-ohm hover:underline">{next.title} →</Link> : <Link href="/play" className="text-cyan-ohm hover:underline">Path complete: test yourself in OHMSETU Play →</Link>}
        </nav>
      </Container>
    </article>
  );
}
