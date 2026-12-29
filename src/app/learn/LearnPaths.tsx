"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { getKit } from "@/data/kits";
import { LEARNING_PATHS } from "@/data/lessons";
import { useApp } from "@/lib/app-state";
import { ButtonLink } from "@/components/ui/primitives";

export function LearnPaths() {
  const { progress } = useApp();
  const available = LEARNING_PATHS.filter((p) => p.status === "available");
  const planned = LEARNING_PATHS.filter((p) => p.status !== "available");
  return (
    <div className="space-y-16">
      {available.map((path) => {
        const done = path.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
        const next = path.lessons.find((l) => !progress.completedLessons.includes(l.id));
        const kit = getKit(path.id);
        return (
          <section key={path.id} className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16" aria-labelledby={`path-${path.id}`}>
            <div className="self-start lg:sticky lg:top-24">
              <h2 id={`path-${path.id}`} className="font-display text-3xl font-semibold leading-tight text-heading">{path.title}</h2>
              <p className="mt-2 text-muted">{path.description}</p>
              <div className="mt-5 flex gap-1" role="img" aria-label={`${done} of ${path.lessons.length} lessons done`}>
                {path.lessons.map((l) => (
                  <span key={l.id} className={`h-2 flex-1 rounded-sm ${progress.completedLessons.includes(l.id) ? "bg-emerald-ohm" : "bg-navy-700"}`} />
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">{done} of {path.lessons.length} lessons done</p>
              {next && (
                <ButtonLink href={`/learn/${next.id}`} className="mt-5 w-full">
                  {done === 0 ? "Start with lesson 1" : `Continue with lesson ${next.order}`}
                </ButtonLink>
              )}
              {kit && (
                <p className="mt-5 text-sm text-muted">
                  Learning with real parts? <Link href={`/kits/${kit.slug}`} className="link">See the {kit.name}</Link>
                </p>
              )}
            </div>
            <ol className="divide-y divide-line border-y border-line">
              {path.lessons.map((l) => {
                const complete = progress.completedLessons.includes(l.id);
                const score = progress.quizScores[l.id];
                return (
                  <li key={l.id}>
                    <Link href={`/learn/${l.id}`} className="group flex gap-5 py-5">
                      <span className={`font-display grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 text-xl font-semibold ${complete ? "border-emerald-ohm bg-emerald-ohm text-on-accent" : l === next ? "border-cyan-ohm text-cyan-ohm" : "border-line text-muted"}`}>
                        {complete ? <Check className="h-5 w-5" aria-label="Completed" /> : l.order}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-medium leading-snug text-heading group-hover:underline">{l.title}</span>
                        <span className="mt-0.5 block text-muted">{l.goal}</span>
                        {score && <span className="mt-1 block text-sm text-emerald-ohm">Quiz: {score.correct} of {score.total} correct</span>}
                      </span>
                      <span className="shrink-0 pt-1 text-sm text-muted">{l.minutes} min</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section aria-labelledby="planned-paths">
        <h2 id="planned-paths" className="font-display text-3xl font-semibold text-heading">What comes after</h2>
        <p className="mt-1 text-muted">These paths are in development. Open one to see the planned topics.</p>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {planned.map((path) => {
            const kit = getKit(path.id);
            return (
              <details key={path.id} className="group py-4">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="text-lg font-medium text-heading group-hover:underline">{path.title}</span>
                    <span className="ml-3 text-sm text-muted">{path.level}</span>
                  </span>
                  <span className="shrink-0 text-sm text-cyan-ohm">
                    <span className="group-open:hidden">Show topics</span>
                    <span className="hidden group-open:inline">Hide topics</span>
                  </span>
                </summary>
                <p className="mt-2 max-w-2xl text-muted">{path.description}</p>
                <ul className="mt-3 list-disc gap-x-10 space-y-1 pl-5 text-ink sm:columns-2">
                  {path.plannedTopics?.map((t) => <li key={t}>{t}</li>)}
                </ul>
                {kit && <Link href={`/kits/${kit.slug}`} className="link mt-4 inline-block text-sm">Parts for this level: {kit.name}</Link>}
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
