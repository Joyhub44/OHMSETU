"use client";

import { getSupabase } from "@/lib/supabase/client";
import type { Difficulty } from "./catalog";

export interface LeaderRow {
  display_name: string;
  best_score: number;
  difficulty: string;
}

/**
 * Scores are submitted by the browser, so they are client-reported and not tamper-proof.
 * The database caps values with a CHECK constraint and RLS only lets players insert their own rows.
 */
export async function submitScore(userId: string, gameId: string, difficulty: Difficulty, score: number, daily: boolean): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return "Cloud leaderboard is not configured.";
  const { error } = await sb.from("game_sessions").insert({ user_id: userId, game_id: gameId, difficulty, score: Math.round(score), is_daily: daily });
  return error?.message ?? null;
}

export async function fetchLeaderboard(gameId: string): Promise<LeaderRow[] | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("game_leaderboard").select("display_name,best_score,difficulty").eq("game_id", gameId).order("best_score", { ascending: false }).limit(10);
  if (error) return null;
  return (data ?? []) as LeaderRow[];
}
