"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "@/lib/supabase/client";
import {
  awardXp,
  emptyProgress,
  evaluateAchievements,
  mergeProgress,
  type Achievement,
  type ProgressState,
} from "@/lib/progress/model";

const STORAGE_KEY = "ohmsetu:progress:v1";

interface Toast {
  id: number;
  title: string;
  body: string;
}

interface AppState {
  ready: boolean;
  user: User | null;
  authConfigured: boolean;
  progress: ProgressState;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  award: (xp: number, label: string, key: string | null) => void;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  completeLesson: (lessonId: string, title: string, quiz: { correct: number; total: number }) => void;
  toggleSavedComponent: (slug: string) => void;
  markComponentViewed: (slug: string) => void;
  recordGame: (gameId: string, score: number, label: string) => { newBest: boolean };
  recordSimulation: () => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (email: string, password: string, name: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  resetLocalProgress: () => void;
}

const Ctx = createContext<AppState | null>(null);

function loadLocal(): ProgressState {
  if (typeof window === "undefined") return emptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as ProgressState;
    return { ...emptyProgress(), ...parsed };
  } catch {
    return emptyProgress();
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pushToasts = useCallback((unlocked: Achievement[]) => {
    if (!unlocked.length) return;
    setToasts((t) => [
      ...t,
      ...unlocked.map((a) => ({ id: ++toastId.current, title: `Achievement unlocked: ${a.title}`, body: a.description })),
    ]);
  }, []);

  // Load local progress on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage after mount
    setProgress(loadLocal());
    setReady(true);
  }, []);

  // Auth session
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Pull cloud progress after sign-in and merge with local
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user || !ready) return;
    let cancelled = false;
    sb.from("user_progress")
      .select("state")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled || error) return;
        if (data?.state) setProgress((local) => mergeProgress(local, { ...emptyProgress(), ...(data.state as ProgressState) }));
      });
    return () => {
      cancelled = true;
    };
  }, [user, ready]);

  // Persist locally + debounce cloud sync
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      /* storage full or disabled */
    }
    const sb = getSupabase();
    if (!sb || !user) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      void sb.from("user_progress").upsert({ user_id: user.id, state: progress, xp: progress.xp, updated_at: new Date().toISOString() });
    }, 1200);
  }, [progress, ready, user]);

  const update = useCallback(
    (fn: (s: ProgressState) => ProgressState) => {
      setProgress((prev) => {
        const { state, unlocked } = evaluateAchievements(fn(prev));
        if (unlocked.length) queueMicrotask(() => pushToasts(unlocked));
        return state;
      });
    },
    [pushToasts],
  );

  const award = useCallback((xp: number, label: string, key: string | null) => update((s) => awardXp(s, xp, label, key)), [update]);

  const value = useMemo<AppState>(
    () => ({
      ready,
      user,
      authConfigured: supabaseConfigured,
      progress,
      toasts,
      dismissToast: (id) => setToasts((t) => t.filter((x) => x.id !== id)),
      award,
      update,
      completeLesson: (lessonId, title, quiz) =>
        update((s) => {
          const prevQuiz = s.quizScores[lessonId];
          const better = !prevQuiz || quiz.correct / quiz.total > prevQuiz.correct / prevQuiz.total;
          const base: ProgressState = {
            ...s,
            completedLessons: s.completedLessons.includes(lessonId) ? s.completedLessons : [...s.completedLessons, lessonId],
            quizScores: better ? { ...s.quizScores, [lessonId]: quiz } : s.quizScores,
          };
          const xp = 50 + quiz.correct * 10;
          return awardXp(base, xp, `Completed lesson: ${title}`, `lesson:${lessonId}`);
        }),
      toggleSavedComponent: (slug) =>
        update((s) => ({
          ...s,
          savedComponents: s.savedComponents.includes(slug)
            ? s.savedComponents.filter((x) => x !== slug)
            : [...s.savedComponents, slug],
        })),
      markComponentViewed: (slug) =>
        update((s) => {
          if (s.viewedComponents.includes(slug)) return s;
          const next = { ...s, viewedComponents: [...s.viewedComponents, slug] };
          return awardXp(next, 5, `Explored a component`, `view:${slug}`);
        }),
      recordGame: (gameId, score, label) => {
        const newBest = score > (progress.gameBests[gameId] ?? 0);
        update((s) => {
          const isBest = score > (s.gameBests[gameId] ?? 0);
          const next: ProgressState = {
            ...s,
            gamesPlayed: s.gamesPlayed + 1,
            gameBests: isBest ? { ...s.gameBests, [gameId]: score } : s.gameBests,
          };
          // XP scales with score but is capped per session to keep progression meaningful
          return awardXp(next, Math.min(100, Math.round(score / 10)), label, null);
        });
        return { newBest };
      },
      recordSimulation: () =>
        update((s) => {
          const next = { ...s, circuitsSimulated: s.circuitsSimulated + 1 };
          return s.circuitsSimulated === 0 ? awardXp(next, 25, "Ran your first circuit simulation", "first-sim") : next;
        }),
      signIn: async (email, password) => {
        const sb = getSupabase();
        if (!sb) return "Authentication is not configured on this deployment.";
        const { error } = await sb.auth.signInWithPassword({ email, password });
        return error ? error.message : null;
      },
      signUp: async (email, password, name) => {
        const sb = getSupabase();
        if (!sb) return "Authentication is not configured on this deployment.";
        const { error } = await sb.auth.signUp({ email, password, options: { data: { display_name: name }, emailRedirectTo: `${window.location.origin}/login?confirmed=1` } });
        return error ? error.message : null;
      },
      signOut: async () => {
        const sb = getSupabase();
        if (sb) await sb.auth.signOut();
        setUser(null);
      },
      resetLocalProgress: () => setProgress(emptyProgress()),
    }),
    [ready, user, progress, toasts, award, update],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppStateProvider");
  return ctx;
}
