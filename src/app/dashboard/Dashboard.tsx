"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, Bell, Bookmark, CalendarDays, CircuitBoard, Flame, GraduationCap, Lock, Settings, Trophy } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { ACHIEVEMENTS, levelFor } from "@/lib/progress/model";
import { getComponent } from "@/data/components";
import { ALL_LESSONS } from "@/data/lessons";
import { GAMES, dailyChallenge } from "@/lib/games/catalog";
import { encodeShare, listCloudCircuits, listLocalCircuits, type SavedCircuit } from "@/lib/lab/storage";
import { Badge, ButtonLink } from "@/components/ui/primitives";

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return `${Math.floor(s / 86400)} d ago`;
}

export function Dashboard() {
  const { progress, user, ready } = useApp();
  const [circuits, setCircuits] = useState<SavedCircuit[]>([]);
  const [daily, setDaily] = useState<ReturnType<typeof dailyChallenge> | null>(null);

  useEffect(() => {
    let alive = true;
    const local = listLocalCircuits();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser-only storage after mount
    setCircuits(local);
    setDaily(dailyChallenge());
    if (user)
      listCloudCircuits(user.id).then((cloud) => {
        if (alive) setCircuits([...cloud, ...local]);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const lvl = levelFor(progress.xp);
  const name = (user?.user_metadata?.display_name as string | undefined) ?? (user ? user.email : "Guest maker");
  const nextLesson = ALL_LESSONS.find((l) => !progress.completedLessons.includes(l.id));
  const lessonPct = Math.round((progress.completedLessons.length / ALL_LESSONS.length) * 100);
  const dailyDone = daily ? progress.awarded.includes(`daily:${daily.key}`) : true;
  const today = new Date().toISOString().slice(0, 10);
  const streakAtRisk = progress.streak.count > 0 && progress.streak.lastDate !== today;

  const notifications: { icon: typeof Bell; text: string; href?: string }[] = [];
  if (daily && !dailyDone) notifications.push({ icon: CalendarDays, text: `Today's daily challenge is ${daily.game.title}.`, href: `/play/${daily.game.id}?daily=1` });
  if (streakAtRisk) notifications.push({ icon: Flame, text: `Keep your ${progress.streak.count}-day streak alive: finish a lesson or game today.`, href: "/learn" });
  if (nextLesson) notifications.push({ icon: GraduationCap, text: `Next lesson: ${nextLesson.title}.`, href: `/learn/${nextLesson.id}` });
  if (!user) notifications.push({ icon: Lock, text: "You are in guest mode. Progress is saved in this browser only.", href: "/login" });

  if (!ready) return <div className="card h-64 animate-pulse" aria-busy="true" />;

  return (
    <div className="space-y-6">
      {/* Profile & level */}
      <div className="card grid gap-6 p-6 md:grid-cols-[1fr_auto]">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-ohm to-emerald-ohm font-[family-name:var(--font-display)] text-2xl font-bold text-on-accent">
            {String(name).slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xl font-semibold text-heading">{name}</p>
            <p className="text-sm text-muted">
              Level {lvl.level} · {lvl.title} · {progress.xp} XP
            </p>
            <div className="mt-2 h-2 w-full max-w-md overflow-hidden rounded-full bg-navy-800" role="progressbar" aria-valuenow={Math.round(lvl.progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next level">
              <div className="h-full rounded-full bg-gradient-to-r from-cyan-ohm to-emerald-ohm" style={{ width: `${lvl.progress * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-muted">{lvl.next ? `${lvl.next.minXp - progress.xp} XP to ${lvl.next.title}` : "Maximum level reached"}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="warn">
            <Flame className="h-3 w-3" /> {progress.streak.count}-day streak
          </Badge>
          <ButtonLink href="/settings" variant="secondary">
            <Settings className="h-4 w-4" /> Settings
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Notifications */}
        <section id="notifications" className="card p-5 lg:col-span-1" aria-labelledby="notif-h">
          <h2 id="notif-h" className="flex items-center gap-2 font-semibold text-heading">
            <Bell className="h-4 w-4 text-cyan-ohm" /> Notifications
          </h2>
          {notifications.length === 0 ? (
            <p className="mt-3 text-sm text-muted">You&apos;re all caught up.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {notifications.map((n) => (
                <li key={n.text}>
                  <Link href={n.href ?? "#"} className="flex gap-3 rounded-lg border border-line p-3 text-sm text-ink hover:border-cyan-ohm/50">
                    <n.icon className="h-4 w-4 shrink-0 text-cyan-ohm" />
                    {n.text}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Learning progress */}
        <section className="card p-5 lg:col-span-2" aria-labelledby="learn-h">
          <div className="flex items-center justify-between">
            <h2 id="learn-h" className="flex items-center gap-2 font-semibold text-heading">
              <GraduationCap className="h-4 w-4 text-cyan-ohm" /> Learning progress
            </h2>
            <span className="text-sm text-muted">{lessonPct}% of Foundations</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {ALL_LESSONS.map((l) => {
              const done = progress.completedLessons.includes(l.id);
              const q = progress.quizScores[l.id];
              return (
                <Link key={l.id} href={`/learn/${l.id}`} className={`flex items-center justify-between rounded-lg border p-3 text-sm ${done ? "border-emerald-ohm/40 bg-emerald-ohm/5" : "border-line hover:border-cyan-ohm/40"}`}>
                  <span className="text-ink">
                    {l.order}. {l.title}
                  </span>
                  {done ? <Badge tone="emerald">{q ? `${q.correct}/${q.total}` : "Done"}</Badge> : <span className="text-xs text-muted">{l.minutes} min</span>}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Games */}
        <section className="card p-5" aria-labelledby="games-h">
          <h2 id="games-h" className="flex items-center gap-2 font-semibold text-heading">
            <Trophy className="h-4 w-4 text-saffron" /> Game bests
          </h2>
          <ul className="mt-3 divide-y divide-line/60 text-sm">
            {GAMES.map((g) => (
              <li key={g.id} className="flex items-center justify-between py-2">
                <Link href={`/play/${g.id}`} className="text-ink hover:text-cyan-ohm">
                  {g.title}
                </Link>
                <span className="font-mono text-cyan-ohm">{progress.gameBests[g.id] ?? "—"}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">{progress.gamesPlayed} games played</p>
        </section>

        {/* Achievements */}
        <section className="card p-5" aria-labelledby="ach-h">
          <h2 id="ach-h" className="flex items-center gap-2 font-semibold text-heading">
            <Award className="h-4 w-4 text-saffron" /> Achievements · {progress.achievements.length}/{ACHIEVEMENTS.length}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {ACHIEVEMENTS.map((a) => {
              const got = progress.achievements.includes(a.id);
              return (
                <li key={a.id} className={`rounded-lg border p-3 text-sm ${got ? "border-saffron/50 bg-saffron/5" : "border-line opacity-60"}`}>
                  <p className={got ? "font-semibold text-heading" : "text-ink"}>{a.title}</p>
                  <p className="text-xs text-muted">{a.description}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Saved components */}
        <section className="card p-5" aria-labelledby="saved-h">
          <h2 id="saved-h" className="flex items-center gap-2 font-semibold text-heading">
            <Bookmark className="h-4 w-4 text-cyan-ohm" /> Saved components
          </h2>
          {progress.savedComponents.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              Nothing saved yet. Use the bookmark button on any <Link href="/components" className="text-cyan-ohm hover:underline">component profile</Link>.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {progress.savedComponents.map((s) => {
                const c = getComponent(s);
                return c ? (
                  <Link key={s} href={`/components/${s}`} className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:border-cyan-ohm/50">
                    {c.name}
                  </Link>
                ) : null;
              })}
            </div>
          )}
        </section>

        {/* Saved circuits */}
        <section className="card p-5" aria-labelledby="circ-h">
          <h2 id="circ-h" className="flex items-center gap-2 font-semibold text-heading">
            <CircuitBoard className="h-4 w-4 text-cyan-ohm" /> Saved circuits
          </h2>
          {circuits.length === 0 ? (
            <p className="mt-3 text-sm text-muted">
              No saved circuits yet. Build one in the <Link href="/lab" className="text-cyan-ohm hover:underline">Virtual Lab</Link> and press Save.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line/60 text-sm">
              {circuits.slice(0, 8).map((c) => (
                <li key={(c.cloud ? "c" : "l") + c.id} className="flex items-center justify-between gap-2 py-2">
                  <a href={`/lab#c=${encodeShare(c.doc)}`} className="truncate text-ink hover:text-cyan-ohm">
                    {c.name}
                  </a>
                  <span className="shrink-0 text-xs text-muted">
                    {c.cloud ? "Cloud" : "This device"} · {timeAgo(c.updatedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Activity */}
      <section className="card p-5" aria-labelledby="act-h">
        <h2 id="act-h" className="font-semibold text-heading">
          Recent activity
        </h2>
        {progress.activity.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Your XP history will appear here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line/60 text-sm">
            {progress.activity.slice(0, 10).map((a, i) => (
              <li key={i} className="flex justify-between py-2">
                <span className="text-ink">{a.label}</span>
                <span className="text-muted">
                  <span className="font-mono text-emerald-ohm">+{a.xp} XP</span> · {timeAgo(a.at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
