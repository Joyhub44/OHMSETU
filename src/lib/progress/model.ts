/** Pure progress model: XP, levels, streaks and achievements (no React, unit-testable). */

import { mergeTown, type TownSave } from "@/lib/roshanpur/town";

export interface ActivityItem {
  at: string; // ISO timestamp
  label: string;
  xp: number;
}

export interface ProgressState {
  version: 1;
  xp: number;
  completedLessons: string[];
  quizScores: Record<string, { correct: number; total: number }>;
  achievements: string[];
  savedComponents: string[];
  viewedComponents: string[];
  gameBests: Record<string, number>;
  gamesPlayed: number;
  circuitsSimulated: number;
  streak: { count: number; lastDate: string | null };
  activity: ActivityItem[];
  /** Keys of one-time XP awards already granted (prevents farming the same lesson/challenge) */
  awarded: string[];
  /** Repairs made in the Roshanpur story game */
  roshanpur?: TownSave;
}

export const emptyProgress = (): ProgressState => ({
  version: 1,
  xp: 0,
  completedLessons: [],
  quizScores: {},
  achievements: [],
  savedComponents: [],
  viewedComponents: [],
  gameBests: {},
  gamesPlayed: 0,
  circuitsSimulated: 0,
  streak: { count: 0, lastDate: null },
  activity: [],
  awarded: [],
});

export const LEVELS = [
  { level: 1, title: "Curious Spark", minXp: 0 },
  { level: 2, title: "Circuit Explorer", minXp: 150 },
  { level: 3, title: "Junction Builder", minXp: 400 },
  { level: 4, title: "Signal Tracer", minXp: 800 },
  { level: 5, title: "Systems Maker", minXp: 1400 },
  { level: 6, title: "Design Engineer", minXp: 2200 },
  { level: 7, title: "Innovation Architect", minXp: 3200 },
];

export function levelFor(xp: number) {
  let current = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.minXp) current = l;
  const next = LEVELS.find((l) => l.minXp > xp) ?? null;
  const progress = next ? (xp - current.minXp) / (next.minXp - current.minXp) : 1;
  return { ...current, next, progress };
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name hint
  test: (s: ProgressState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-lesson", title: "First Light", description: "Complete your first lesson.", icon: "BookOpen", test: (s) => s.completedLessons.length >= 1 },
  { id: "foundations", title: "Foundations Laid", description: "Complete the entire Beginner path.", icon: "GraduationCap", test: (s) => s.completedLessons.length >= 7 },
  { id: "perfect-quiz", title: "Zero Error", description: "Score 100% on a knowledge check.", icon: "Target", test: (s) => Object.values(s.quizScores).some((q) => q.total > 0 && q.correct === q.total) },
  { id: "first-sim", title: "Power On", description: "Run your first circuit in the Virtual Lab.", icon: "Zap", test: (s) => s.circuitsSimulated >= 1 },
  { id: "first-game", title: "Player One", description: "Finish any OHMSETU Play game.", icon: "Gamepad2", test: (s) => s.gamesPlayed >= 1 },
  { id: "all-games", title: "Arcade Engineer", description: "Set a best score in all five games.", icon: "Trophy", test: (s) => Object.keys(s.gameBests).length >= 5 },
  { id: "collector", title: "Parts Bin", description: "Save 5 components to your library.", icon: "Bookmark", test: (s) => s.savedComponents.length >= 5 },
  { id: "explorer", title: "Component Cartographer", description: "Explore 10 different component pages.", icon: "Compass", test: (s) => s.viewedComponents.length >= 10 },
  { id: "streak-3", title: "On a Roll", description: "Learn on 3 consecutive days.", icon: "Flame", test: (s) => s.streak.count >= 3 },
  { id: "xp-1000", title: "Kilo-XP", description: "Earn 1,000 XP.", icon: "Gauge", test: (s) => s.xp >= 1000 },
];

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function touchStreak(s: ProgressState, now = new Date()): ProgressState {
  const today = dayKey(now);
  if (s.streak.lastDate === today) return s;
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000));
  const count = s.streak.lastDate === yesterday ? s.streak.count + 1 : 1;
  return { ...s, streak: { count, lastDate: today } };
}

/** Award XP once per key (key = null means repeatable) and log the activity. */
export function awardXp(s: ProgressState, xp: number, label: string, key: string | null, now = new Date()): ProgressState {
  if (key && s.awarded.includes(key)) return s;
  const next: ProgressState = {
    ...touchStreak(s, now),
    xp: s.xp + xp,
    awarded: key ? [...s.awarded, key] : s.awarded,
    activity: [{ at: now.toISOString(), label, xp }, ...s.activity].slice(0, 50),
  };
  return next;
}

/** Evaluate achievement rules; returns the new state and the newly unlocked achievements. */
export function evaluateAchievements(s: ProgressState): { state: ProgressState; unlocked: Achievement[] } {
  const unlocked = ACHIEVEMENTS.filter((a) => !s.achievements.includes(a.id) && a.test(s));
  if (!unlocked.length) return { state: s, unlocked };
  return { state: { ...s, achievements: [...s.achievements, ...unlocked.map((a) => a.id)] }, unlocked };
}

/** Merge two progress snapshots (local + cloud) without losing progress from either. */
export function mergeProgress(a: ProgressState, b: ProgressState): ProgressState {
  const union = (x: string[], y: string[]) => Array.from(new Set([...x, ...y]));
  const bests: Record<string, number> = { ...a.gameBests };
  for (const [k, v] of Object.entries(b.gameBests)) bests[k] = Math.max(bests[k] ?? 0, v);
  const quiz: Record<string, { correct: number; total: number }> = { ...a.quizScores };
  for (const [k, v] of Object.entries(b.quizScores)) {
    const cur = quiz[k];
    if (!cur || v.correct / Math.max(v.total, 1) > cur.correct / Math.max(cur.total, 1)) quiz[k] = v;
  }
  const activity = [...a.activity, ...b.activity]
    .filter((item, i, arr) => arr.findIndex((o) => o.at === item.at && o.label === item.label) === i)
    .sort((x, y) => (x.at < y.at ? 1 : -1))
    .slice(0, 50);
  const streak =
    (a.streak.lastDate ?? "") >= (b.streak.lastDate ?? "") ? a.streak : b.streak;
  return {
    version: 1,
    xp: Math.max(a.xp, b.xp),
    completedLessons: union(a.completedLessons, b.completedLessons),
    quizScores: quiz,
    achievements: union(a.achievements, b.achievements),
    savedComponents: union(a.savedComponents, b.savedComponents),
    viewedComponents: union(a.viewedComponents, b.viewedComponents),
    gameBests: bests,
    gamesPlayed: Math.max(a.gamesPlayed, b.gamesPlayed),
    circuitsSimulated: Math.max(a.circuitsSimulated, b.circuitsSimulated),
    streak,
    activity,
    awarded: union(a.awarded, b.awarded),
    roshanpur: mergeTown(a.roshanpur, b.roshanpur),
  };
}
