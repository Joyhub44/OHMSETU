"use client";

import Link from "next/link";
import { CheckCircle2, Circle, Clock, Lock, Package } from "lucide-react";
import { getKit } from "@/data/kits";
import { LEARNING_PATHS } from "@/data/lessons";
import { useApp } from "@/lib/app-state";
import { Badge } from "@/components/ui/primitives";

export function LearnPaths() {
  const { progress } = useApp();
  return (
    <div className="space-y-8">
      {LEARNING_PATHS.map((path) => {
        const done = path.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
        const pct = path.lessons.length ? Math.round((done / path.lessons.length) * 100) : 0;
        const kit = getKit(path.id);
        const next = path.lessons.find((l) => !progress.completedLessons.includes(l.id));
        return (
          <section key={path.id} className="card p-6" aria-labelledby={`path-${path.id}`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex gap-2">
                  <Badge tone={path.level === "Beginner" ? "emerald" : "cyan"}>{path.level}</Badge>
                  {path.status === "planned" && <Badge tone="warn">In development</Badge>}
                </div>
                <h2 id={`path-${path.id}`} className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">{path.title}</h2>
                <p className="mt-1 max-w-2xl text-sm text-muted">{path.description}</p>
              </div>
              {path.status === "available" && (
                <div className="w-full sm:w-56">
                  <div className="flex justify-between text-xs text-muted"><span>{done}/{path.lessons.length} lessons</span><span>{pct}%</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy-800">
                    <div className="h-full bg-gradient-to-r from-teal-ohm to-cyan-ohm" style={{ width: `${pct}%` }} />
                  </div>
                  {next && (
                    <Link href={`/learn/${next.id}`} className="mt-3 block rounded-xl bg-cyan-ohm px-4 py-2 text-center text-sm font-semibold text-on-accent hover:bg-cyan-bright">
                      {done === 0 ? "Start path" : "Continue"}
                    </Link>
                  )}
                </div>
              )}
            </div>
            {path.status === "available" ? (
              <ol className="mt-6 grid gap-3 md:grid-cols-2">
                {path.lessons.map((l) => {
                  const complete = progress.completedLessons.includes(l.id);
                  const score = progress.quizScores[l.id];
                  return (
                    <li key={l.id}>
                      <Link href={`/learn/${l.id}`} className="flex items-start gap-3 rounded-xl border border-line bg-navy-950/50 p-4 transition hover:border-cyan-ohm/50">
                        {complete ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-ohm" aria-label="Completed" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-label="Not started" />}
                        <span className="flex-1">
                          <span className="block font-semibold text-heading">{l.order}. {l.title}</span>
                          <span className="block text-sm text-muted">{l.goal}</span>
                          <span className="mt-1 flex items-center gap-3 text-xs text-muted">
                            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" aria-hidden />{l.minutes} min</span>
                            {score && <span className="text-emerald-ohm">Quiz {score.correct}/{score.total}</span>}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <ul className="mt-5 flex flex-wrap gap-2">
                {path.plannedTopics?.map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs text-muted">
                    <Lock className="h-3 w-3" aria-hidden />{t}
                  </li>
                ))}
              </ul>
            )}
            {kit && (
              <Link href={`/kits/${kit.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-ohm hover:underline">
                <Package className="h-4 w-4" aria-hidden /> Parts for this level: {kit.name}
              </Link>
            )}
          </section>
        );
      })}
    </div>
  );
}
