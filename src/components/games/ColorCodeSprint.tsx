"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { mulberry32 } from "@/lib/games/rng";
import { DIFFICULTY_MULT } from "@/lib/games/catalog";
import { SPRINT_SECONDS, makeColorQuestion, pointsForCorrect } from "@/lib/games/colorcode";
import { formatOhms } from "@/lib/format";
import { ResistorBands } from "./ResistorBands";
import type { GameProps } from "./GameShell";

export function ColorCodeSprint({ seed, difficulty, onFinish }: GameProps) {
  const [rng] = useState(() => mulberry32(seed));
  const [q, setQ] = useState(() => makeColorQuestion(rng, difficulty));
  const [left, setLeft] = useState(SPRINT_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState({ right: 0, wrong: 0 });
  const [flash, setFlash] = useState<"right" | "wrong" | null>(null);
  const done = useRef(false);
  const latest = useRef({ score, stats });
  useEffect(() => {
    latest.current = { score, stats };
  }, [score, stats]);

  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (left <= 0 && !done.current) {
      done.current = true;
      const { score: s, stats: st } = latest.current;
      onFinish(s * DIFFICULTY_MULT[difficulty], `${st.right} correct, ${st.wrong} wrong in ${SPRINT_SECONDS} s.`);
    }
  }, [left, difficulty, onFinish]);

  const answer = (v: number) => {
    if (left <= 0) return;
    if (v === q.answer) {
      setScore((s) => s + pointsForCorrect(streak));
      setStreak((s) => s + 1);
      setStats((s) => ({ ...s, right: s.right + 1 }));
      setFlash("right");
    } else {
      setStreak(0);
      setStats((s) => ({ ...s, wrong: s.wrong + 1 }));
      setFlash("wrong");
    }
    setQ(makeColorQuestion(rng, difficulty));
    setTimeout(() => setFlash(null), 250);
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className={`inline-flex items-center gap-1 font-mono ${left <= 10 ? "text-danger" : "text-ink"}`}>
          <Timer className="h-4 w-4" /> {Math.max(0, left)} s
        </span>
        <span className="text-muted">
          Score <span className="font-mono text-heading">{Math.round(score * DIFFICULTY_MULT[difficulty])}</span> · Streak <span className="font-mono text-saffron">{streak}</span>
        </span>
      </div>
      <div className={`mt-4 rounded-xl border p-4 transition-colors ${flash === "right" ? "border-emerald-ohm bg-emerald-ohm/10" : flash === "wrong" ? "border-danger bg-danger/10" : "border-line bg-navy-950/60"}`}>
        <ResistorBands bands={q.bands} className="mx-auto w-full max-w-md" />
        <p className="mt-2 text-center text-xs text-muted">{q.bands.length}-band resistor: {q.bands.join(" · ")}</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {q.options.map((v) => (
          <button key={v} type="button" onClick={() => answer(v)} className="rounded-xl border border-line bg-navy-900 px-4 py-3 font-mono text-lg text-ink transition-colors hover:border-cyan-ohm hover:text-cyan-ohm">
            {formatOhms(v)}
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Tip: digits first, then the multiplier band (number of zeros), then tolerance.</p>
    </div>
  );
}
