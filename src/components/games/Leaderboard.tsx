"use client";

import { useEffect, useState } from "react";
import { Medal } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { fetchLeaderboard, type LeaderRow } from "@/lib/games/leaderboard";
import { supabaseConfigured } from "@/lib/supabase/client";

export function Leaderboard({ gameId, refresh = 0 }: { gameId: string; refresh?: number }) {
  const { progress, user } = useApp();
  const [rows, setRows] = useState<LeaderRow[] | null>(null);

  useEffect(() => {
    let alive = true;
    fetchLeaderboard(gameId).then((r) => alive && setRows(r));
    return () => {
      alive = false;
    };
  }, [gameId, refresh]);

  return (
    <div className="card p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
        <Medal className="h-4 w-4 text-saffron" aria-hidden /> Leaderboard
      </h3>
      {!supabaseConfigured ? (
        <p className="mt-2 text-xs text-muted">
          The global leaderboard turns on when this deployment is connected to Supabase. Your personal best ({progress.gameBests[gameId] ?? 0}) is saved on this device.
        </p>
      ) : rows === null ? (
        <p className="mt-2 text-xs text-muted">Leaderboard unavailable right now.</p>
      ) : rows.length === 0 ? (
        <p className="mt-2 text-xs text-muted">No scores yet. Be the first!</p>
      ) : (
        <ol className="mt-3 space-y-1.5 text-sm">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-2">
              <span className="truncate text-ink">
                <span className="mr-2 font-mono text-muted">{i + 1}.</span>
                {r.display_name}
              </span>
              <span className="font-mono text-cyan-ohm">{r.best_score}</span>
            </li>
          ))}
        </ol>
      )}
      {supabaseConfigured && !user && <p className="mt-3 text-xs text-muted">Sign in to post your scores.</p>}
      {supabaseConfigured && <p className="mt-3 text-[11px] text-muted/70">Scores are reported by players&apos; browsers and are not independently verified.</p>}
    </div>
  );
}
