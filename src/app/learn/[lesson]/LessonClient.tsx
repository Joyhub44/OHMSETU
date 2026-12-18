"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/data/lessons";
import type { LabKey } from "@/data/types";
import { ComponentLab } from "@/components/labs/ComponentLab";
import { OhmsLawWidget, SeriesParallelWidget } from "@/components/labs/LessonWidgets";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/primitives";

export function LessonInteractive({ widget }: { widget: LabKey | "ohms-law" | "series-parallel" }) {
  if (widget === "ohms-law") return <OhmsLawWidget />;
  if (widget === "series-parallel") return <SeriesParallelWidget />;
  return <ComponentLab lab={widget} />;
}

export function LessonQuiz({ lessonId, title, questions }: { lessonId: string; title: string; questions: QuizQuestion[] }) {
  const { completeLesson, progress } = useApp();
  const [answers, setAnswers] = useState<Array<number | null>>(questions.map(() => null));
  const [submitted, setSubmitted] = useState(false);
  const correct = answers.filter((a, i) => a === questions[i].answer).length;
  const already = progress.completedLessons.includes(lessonId);

  const submit = () => {
    setSubmitted(true);
    completeLesson(lessonId, title, { correct, total: questions.length });
  };

  return (
    <div className="mt-4 space-y-4">
      {questions.map((q, qi) => (
        <fieldset key={q.q} className="card p-5">
          <legend className="sr-only">Question {qi + 1}</legend>
          <p className="font-semibold text-heading">{qi + 1}. {q.q}</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((o, oi) => {
              const chosen = answers[qi] === oi;
              const isRight = q.answer === oi;
              const state = submitted ? (isRight ? "right" : chosen ? "wrong" : "idle") : chosen ? "chosen" : "idle";
              const cls = {
                right: "border-emerald-ohm bg-emerald-ohm/10 text-emerald-ohm",
                wrong: "border-danger bg-danger/10 text-danger",
                chosen: "border-cyan-ohm bg-cyan-ohm/10 text-cyan-ohm",
                idle: "border-line text-ink hover:border-cyan-ohm/40",
              }[state];
              return (
                <label key={o} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${cls} ${submitted ? "cursor-default" : ""}`}>
                  <input
                    type="radio"
                    name={`q-${qi}`}
                    checked={chosen}
                    disabled={submitted}
                    onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))}
                    className="sr-only"
                  />
                  {submitted && isRight ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> : submitted && chosen ? <XCircle className="h-4 w-4 shrink-0" aria-hidden /> : <span className={`h-3 w-3 shrink-0 rounded-full border ${chosen ? "border-cyan-ohm bg-cyan-ohm" : "border-muted"}`} />}
                  {o}
                </label>
              );
            })}
          </div>
          {submitted && <p className="mt-3 text-sm text-muted">{q.explanation}</p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <Button onClick={submit} disabled={answers.some((a) => a === null)}>
            Check answers
          </Button>
        ) : (
          <>
            <p className={`rounded-xl px-4 py-2 text-sm font-semibold ${correct === questions.length ? "bg-emerald-ohm/15 text-emerald-ohm" : "bg-cyan-ohm/10 text-cyan-ohm"}`} role="status">
              You scored {correct}/{questions.length}. {already ? "Lesson complete." : ""} {correct === questions.length ? "Perfect!" : "Review the explanations and try again any time."}
            </p>
            <Button variant="secondary" onClick={() => { setSubmitted(false); setAnswers(questions.map(() => null)); }}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Retry
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
