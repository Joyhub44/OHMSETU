"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, CircuitBoard, Cpu, Flame, Palette, Puzzle, Sigma, Trophy } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { DAILY_BONUS_XP, GAMES, dailyChallenge } from "@/lib/games/catalog";
import { levelFor } from "@/lib/progress/model";
import { Badge, ButtonLink } from "@/components/ui/primitives";

const ICONS: Record<string, typeof Cpu> = {
  "circuit-rescue": CircuitBoard,
  "resistance-challenge": Sigma,
  "logic-gates": Cpu,
  "color-code-sprint": Palette,
  "symbol-match": Puzzle,
};

export function PlayHub() {
  const { progress } = useApp();
  // The daily challenge depends on the player's local date, so compute it after mount to avoid hydration mismatches.
  const [daily, setDaily] = useState<ReturnType<typeof dailyChallenge> | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the player's local date is only known in the browser
    setDaily(dailyChallenge());
  }, []);
  const lvl = levelFor(progress.xp);
  const dailyDone = daily ? progress.awarded.includes(`daily:${daily.key}`) : false;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-muted">Level</p>
          <p className="mt-1 text-xl font-semibold text-heading">
            {lvl.level} · {lvl.title}
          </p>
          <p className="text-sm text-muted">{progress.xp} XP</p>
        </div>
        <div className="card p-5">
          <p className="flex items-center gap-1 text-xs uppercase tracking-widest text-muted">
            <Flame className="h-3.5 w-3.5 text-saffron" /> Streak
          </p>
          <p className="mt-1 text-xl font-semibold text-heading">{progress.streak.count} day{progress.streak.count === 1 ? "" : "s"}</p>
          <p className="text-sm text-muted">Learn or play on consecutive days to grow it.</p>
        </div>
        <div className="card p-5">
          <p className="flex items-center gap-1 text-xs uppercase tracking-widest text-muted">
            <Trophy className="h-3.5 w-3.5 text-saffron" /> Games played
          </p>
          <p className="mt-1 text-xl font-semibold text-heading">{progress.gamesPlayed}</p>
          <p className="text-sm text-muted">Personal bests are saved on this device and synced when you sign in.</p>
        </div>
      </div>

      {daily && (
        <div className="card flex flex-col gap-4 border-emerald-ohm/40 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-emerald-ohm">
              <CalendarDays className="h-4 w-4" /> Daily challenge · {daily.key}
            </p>
            <p className="mt-1 text-xl font-semibold text-heading">{daily.game.title}</p>
            <p className="text-sm text-muted">Same puzzle for every player today, medium difficulty. Bonus +{DAILY_BONUS_XP} XP once per day.</p>
          </div>
          <div className="flex items-center gap-3">
            {dailyDone && <Badge tone="emerald">Bonus claimed</Badge>}
            <ButtonLink href={`/play/${daily.game.id}?daily=1`}>{dailyDone ? "Replay" : "Play today's challenge"}</ButtonLink>
          </div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g) => {
          const Icon = ICONS[g.id] ?? Cpu;
          return (
            <Link key={g.id} href={`/play/${g.id}`} className="card card-hover group flex flex-col p-6">
              <Icon className="h-8 w-8 text-cyan-ohm" aria-hidden />
              <h2 className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold text-heading">{g.title}</h2>
              <p className="mt-1 text-sm text-muted">{g.tagline}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Badge tone="muted">{g.skill}</Badge>
                <Badge tone="muted">{g.minutes} min</Badge>
                <Badge tone="cyan">Best {progress.gameBests[g.id] ?? 0}</Badge>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="text-xs text-muted">
        Circuit Rescue readings are computed by the OHMSETU circuit solver on the faulty circuit. Resistance and logic games use exact formulas. Nothing is randomly invented.
      </p>
    </div>
  );
}
