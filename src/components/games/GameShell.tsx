"use client";

import Link from "next/link";
import { useState, type ComponentType } from "react";
import { ArrowLeft, CalendarDays, Play, RotateCcw, Trophy } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { DAILY_BONUS_XP, DIFFICULTIES, DIFFICULTY_MULT, dailyChallenge, getGame, type Difficulty } from "@/lib/games/catalog";
import { randomSeed } from "@/lib/games/rng";
import { Badge, Button } from "@/components/ui/primitives";
import { Leaderboard } from "./Leaderboard";
import { submitScore } from "@/lib/games/leaderboard";
import { CircuitRescue } from "./CircuitRescue";
import { ResistanceChallenge } from "./ResistanceChallenge";
import { LogicGateChallenge } from "./LogicGateChallenge";
import { ColorCodeSprint } from "./ColorCodeSprint";
import { SymbolMatch } from "./SymbolMatch";

export interface GameProps {
  seed: number;
  difficulty: Difficulty;
  onFinish: (score: number, summary: string) => void;
}

const COMPONENTS: Record<string, ComponentType<GameProps>> = {
  "circuit-rescue": CircuitRescue,
  "resistance-challenge": ResistanceChallenge,
  "logic-gates": LogicGateChallenge,
  "color-code-sprint": ColorCodeSprint,
  "symbol-match": SymbolMatch,
};

export function GameShell({ gameId, daily }: { gameId: string; daily: boolean }) {
  const game = getGame(gameId)!;
  const Game = COMPONENTS[gameId];
  const { progress, recordGame, award, user } = useApp();
  const [today] = useState(dailyChallenge);
  const isDaily = daily && today.game.id === gameId;
  const [difficulty, setDifficulty] = useState<Difficulty>(isDaily ? today.difficulty : "easy");
  const [phase, setPhase] = useState<"setup" | "playing" | "done">("setup");
  const [seed, setSeed] = useState(0);
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<{ score: number; summary: string; newBest: boolean; cloud: string | null } | null>(null);
  const [lbRefresh, setLbRefresh] = useState(0);

  const start = () => {
    setSeed(isDaily ? today.seed : randomSeed());
    setRun((r) => r + 1);
    setResult(null);
    setPhase("playing");
  };

  const finish = async (raw: number, summary: string) => {
    const score = Math.round(raw);
    const { newBest } = recordGame(gameId, score, `${game.title} (${difficulty})`);
    if (isDaily) award(DAILY_BONUS_XP, `Daily challenge · ${game.title}`, `daily:${today.key}`);
    setResult({ score, summary, newBest, cloud: null });
    setPhase("done");
    if (user) {
      const err = await submitScore(user.id, gameId, difficulty, score, isDaily);
      setResult((r) => (r ? { ...r, cloud: err ? `Score not uploaded: ${err}` : "Score uploaded to the leaderboard." } : r));
      setLbRefresh((n) => n + 1);
    }
  };

  const best = progress.gameBests[gameId] ?? 0;
  const dailyDone = progress.awarded.includes(`daily:${today.key}`);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Link href="/play" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> All games
          </Link>
          {isDaily && (
            <Badge tone="emerald">
              <CalendarDays className="h-3 w-3" /> Daily challenge · {today.key}
            </Badge>
          )}
          <Badge tone="muted">Personal best: {best}</Badge>
        </div>

        {phase === "setup" && (
          <div className="card p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-heading">How to play</h2>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
              {game.howToPlay.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
            <fieldset className="mt-6">
              <legend className="text-sm font-medium text-ink">Difficulty</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={isDaily}
                    onClick={() => setDifficulty(d)}
                    aria-pressed={difficulty === d}
                    className={`rounded-lg border px-4 py-2 text-sm capitalize transition-colors disabled:cursor-not-allowed ${
                      difficulty === d ? "border-cyan-ohm bg-cyan-ohm/15 text-cyan-ohm" : "border-line text-muted hover:text-ink"
                    }`}
                  >
                    {d} <span className="text-xs opacity-70">×{DIFFICULTY_MULT[d]}</span>
                  </button>
                ))}
              </div>
              {isDaily && <p className="mt-2 text-xs text-muted">Daily challenges use a fixed difficulty and the same puzzle for every player today.</p>}
            </fieldset>
            <Button className="mt-6" onClick={start}>
              <Play className="h-4 w-4" /> Start
            </Button>
          </div>
        )}

        {phase === "playing" && <Game key={run} seed={seed} difficulty={difficulty} onFinish={finish} />}

        {phase === "done" && result && (
          <div className="card p-6 text-center" role="status">
            <Trophy className="mx-auto h-10 w-10 text-saffron" aria-hidden />
            <p className="mt-3 text-sm uppercase tracking-widest text-muted">Final score</p>
            <p className="font-[family-name:var(--font-display)] text-5xl font-bold text-heading">{result.score}</p>
            <p className="mt-2 text-sm text-muted">{result.summary}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {result.newBest && <Badge tone="emerald">New personal best!</Badge>}
              <Badge tone="cyan">+{Math.min(100, Math.round(result.score / 10))} XP</Badge>
              {isDaily && <Badge tone="emerald">{dailyDone ? `Daily bonus +${DAILY_BONUS_XP} XP (once per day)` : "Daily bonus"}</Badge>}
            </div>
            {result.cloud && <p className="mt-3 text-xs text-muted">{result.cloud}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={start}>
                <RotateCcw className="h-4 w-4" /> {isDaily ? "Replay daily" : "Play again"}
              </Button>
              <Button variant="secondary" onClick={() => setPhase("setup")}>
                Change difficulty
              </Button>
            </div>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-widest text-cyan-ohm">Skill trained</p>
          <p className="mt-1 text-sm text-ink">{game.skill}</p>
          <p className="mt-3 text-sm text-muted">{game.description}</p>
        </div>
        <Leaderboard gameId={gameId} refresh={lbRefresh} />
      </aside>
    </div>
  );
}
