"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CalendarDays, CircuitBoard, Cpu, Palette, Puzzle, Sigma } from "lucide-react";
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
      <div className="slab flex flex-col gap-5 rounded-lg p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-sm">Story game</p>
          <h2 className="font-display mt-1 text-4xl font-semibold text-heading">Roshanpur</h2>
          <p className="mt-1 max-w-xl text-muted">A storm has put out every light in town, and you are the new engineer. Predict, repair and switch each place back on.</p>
        </div>
        <ButtonLink href="/play/roshanpur" className="shrink-0">{Object.keys(progress.roshanpur?.repairs ?? {}).length ? "Continue the story" : "Start the story"}</ButtonLink>
      </div>
      {daily && (
        <div className="slab flex flex-col gap-5 rounded-lg p-6 sm:p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm"><CalendarDays className="h-4 w-4" aria-hidden /> Today&apos;s challenge</p>
            <p className="font-display mt-1 text-3xl font-semibold text-heading">{daily.game.title}</p>
            <p className="mt-1 text-sm text-muted">Same puzzle for every player today, medium difficulty. Bonus +{DAILY_BONUS_XP} XP once per day.</p>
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
              <h2 className="mt-4 font-display text-2xl font-semibold leading-tight text-heading">{g.title}</h2>
              <p className="mt-1 text-sm text-muted">{g.tagline}</p>
              <dl className="mt-auto grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 pt-5 text-sm">
                <dt className="text-muted">Trains</dt>
                <dd className="text-ink">{g.skill}</dd>
                <dt className="text-muted">Takes</dt>
                <dd className="text-ink">{g.minutes} min</dd>
                <dt className="text-muted">Your best</dt>
                <dd className="text-ink">{progress.gameBests[g.id] ?? "Not played yet"}</dd>
              </dl>
            </Link>
          );
        })}
      </div>
      <dl className="grid grid-cols-3 divide-x divide-line rounded-lg border border-line text-center">
        {[
          { l: "Level", v: `${lvl.level}`, d: lvl.title },
          { l: "Streak", v: `${progress.streak.count}`, d: progress.streak.count === 1 ? "day in a row" : "days in a row" },
          { l: "Games played", v: `${progress.gamesPlayed}`, d: `${progress.xp} XP in total` },
        ].map((x) => (
          <div key={x.l} className="px-2 py-5">
            <dt className="text-sm text-muted">{x.l}</dt>
            <dd className="font-display text-4xl font-semibold text-heading">{x.v}</dd>
            <dd className="text-sm text-muted">{x.d}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted">
        Circuit Rescue readings are computed by the OHMSETU circuit solver on the faulty circuit. Resistance and logic games use exact formulas.
      </p>
    </div>
  );
}
