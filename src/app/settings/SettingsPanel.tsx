"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Globe, LogOut, RotateCcw, Upload, User, Wallet } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { getSupabase } from "@/lib/supabase/client";
import { emptyProgress, type ProgressState } from "@/lib/progress/model";
import { Badge, Button, ButtonLink } from "@/components/ui/primitives";

function Card({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <section className="card p-6">
      <h2 className="flex items-center gap-2 font-semibold text-heading">
        <Icon className="h-4 w-4 text-cyan-ohm" /> {title}
      </h2>
      <div className="mt-4 text-sm text-muted">{children}</div>
    </section>
  );
}

export function SettingsPanel() {
  const { user, authConfigured, signOut, progress, update, resetLocalProgress } = useApp();
  const [name, setName] = useState<string>((user?.user_metadata?.display_name as string | undefined) ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const saveName = async () => {
    const sb = getSupabase();
    if (!sb || !user) return;
    const clean = name.trim().slice(0, 40);
    const { error } = await sb.auth.updateUser({ data: { display_name: clean } });
    if (!error) await sb.from("profiles").update({ display_name: clean }).eq("id", user.id);
    setMsg(error ? error.message : "Display name saved.");
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ohmsetu-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as Partial<ProgressState>;
      if (parsed.version !== 1 || typeof parsed.xp !== "number") throw new Error();
      update(() => ({ ...emptyProgress(), ...parsed, version: 1 }));
      setMsg("Progress imported.");
    } catch {
      setMsg("That file is not a valid OHMSETU progress export.");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card icon={User} title="Account & profile">
        {user ? (
          <div className="space-y-4">
            <p>
              Signed in as <span className="text-ink">{user.email}</span>
            </p>
            <label className="block">
              Display name (shown on leaderboards)
              <div className="mt-1 flex gap-2">
                <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="flex-1 rounded-xl border border-line bg-navy-950 px-3 py-2 text-ink focus:border-cyan-ohm focus:outline-none" />
                <Button onClick={saveName}>Save</Button>
              </div>
            </label>
            <Button variant="secondary" onClick={() => void signOut()}>
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p>You are using OHMSETU as a guest. Progress is stored in this browser only.</p>
            {authConfigured ? <ButtonLink href="/login?mode=signup">Create a free account</ButtonLink> : <p className="text-warn">Accounts are not configured on this deployment yet.</p>}
          </div>
        )}
      </Card>

      <Card icon={Wallet} title="Plan & subscription">
        <div className="flex items-center gap-2">
          <span className="text-ink">Current plan:</span> <Badge tone="emerald">Free (beta)</Badge>
        </div>
        <p className="mt-3">Every feature is free during the beta. Paid plans (for example classroom licences and advanced simulation) are not available yet, so there is nothing to buy or cancel and no payment details are collected.</p>
      </Card>

      <Card icon={Globe} title="Language">
        <label className="block">
          Interface language
          <select className="mt-1 w-full rounded-xl border border-line bg-navy-950 px-3 py-2 text-ink" value="en" onChange={() => undefined}>
            <option value="en">English</option>
            <option value="hi" disabled>
              हिन्दी (Hindi): coming soon
            </option>
          </select>
        </label>
        <p className="mt-2 text-xs">Hindi and other Indian languages are planned after the English launch.</p>
      </Card>

      <Card icon={Download} title="Your data">
        <p>
          {progress.xp} XP · {progress.completedLessons.length} lessons · {progress.achievements.length} achievements
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={exportData}>
            <Download className="h-4 w-4" /> Export progress
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-navy-900 px-4 py-2 text-sm font-semibold text-ink hover:border-cyan-ohm/50">
            <Upload className="h-4 w-4" /> Import
            <input type="file" accept="application/json" className="sr-only" onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
          </label>
        </div>
        <div className="mt-6 border-t border-line pt-4">
          {!confirmReset ? (
            <Button variant="danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" /> Reset progress
            </Button>
          ) : (
            <div className="space-y-2">
              <p className="text-danger">This clears XP, lessons, achievements and game bests on this device{user ? " and in your account" : ""}. It cannot be undone.</p>
              <div className="flex gap-2">
                <Button
                  variant="danger"
                  onClick={() => {
                    resetLocalProgress();
                    setConfirmReset(false);
                    setMsg("Progress reset.");
                  }}
                >
                  Yes, reset
                </Button>
                <Button variant="secondary" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {msg && (
        <p className="rounded-lg border border-cyan-ohm/40 bg-cyan-ohm/10 p-3 text-sm text-cyan-ohm lg:col-span-2" role="status">
          {msg}
        </p>
      )}
      <p className="text-xs text-muted lg:col-span-2">
        See the <Link href="/dashboard" className="text-cyan-ohm hover:underline">dashboard</Link> for achievements and saved items.
      </p>
    </div>
  );
}
