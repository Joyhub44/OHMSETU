"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/primitives";
import { LogoMark } from "@/components/layout/Logo";

export function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { authConfigured, signIn, signUp, signOut, user } = useApp();
  const [mode, setMode] = useState<"signin" | "signup">(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(params.get("confirmed") ? "Email confirmed. You can sign in now." : null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === "signup" && password.length < 8) return setError("Use at least 8 characters for your password.");
    setBusy(true);
    const err = mode === "signin" ? await signIn(email.trim(), password) : await signUp(email.trim(), password, name.trim() || email.split("@")[0]);
    setBusy(false);
    if (err) return setError(err);
    if (mode === "signup") setInfo("Account created. If email confirmation is enabled, check your inbox, then sign in.");
    else router.push("/dashboard");
  };

  const input = "mt-1 w-full rounded-xl border border-line bg-navy-950 px-3 py-2.5 text-ink placeholder:text-muted/60 focus:border-cyan-ohm focus:outline-none";

  if (user)
    return (
      <div className="card w-full max-w-md p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-ohm" />
        <p className="mt-3 text-lg font-semibold text-heading">You&apos;re signed in</p>
        <p className="text-sm text-muted">{user.email}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => router.push("/dashboard")}>Go to dashboard</Button>
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    );

  return (
    <div className="card w-full max-w-md p-8">
      <div className="flex flex-col items-center text-center">
        <LogoMark size={48} />
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-heading">{mode === "signin" ? "Welcome back" : "Create your free account"}</h1>
        <p className="mt-1 text-sm text-muted">Sync progress, saved parts and circuits across devices.</p>
      </div>

      {!authConfigured && (
        <div className="mt-6 flex gap-2 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-warn" role="status">
          <Info className="h-4 w-4 shrink-0" />
          <p>
            Accounts are not configured on this deployment yet, so OHMSETU runs in <strong>guest mode</strong>: all features work and your progress is saved in this browser.{" "}
            <Link href="/dashboard" className="underline">
              Continue as guest
            </Link>
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 rounded-xl border border-line p-1 text-sm" role="tablist">
        {(["signin", "signup"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`rounded-lg py-2 ${mode === m ? "bg-cyan-ohm/15 text-cyan-ohm" : "text-muted"}`}>
            {m === "signin" ? "Sign in" : "Sign up"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <label className="block text-sm text-muted">
            Display name
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" maxLength={40} disabled={!authConfigured} />
          </label>
        )}
        <label className="block text-sm text-muted">
          Email
          <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={!authConfigured} />
        </label>
        <label className="block text-sm text-muted">
          Password
          <input className={input} type="password" required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signin" ? "current-password" : "new-password"} disabled={!authConfigured} />
        </label>
        {error && <p className="rounded-lg border border-danger/40 bg-danger/10 p-2 text-sm text-danger">{error}</p>}
        {info && <p className="rounded-lg border border-emerald-ohm/40 bg-emerald-ohm/10 p-2 text-sm text-emerald-ohm">{info}</p>}
        <Button type="submit" className="w-full" disabled={busy || !authConfigured}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-xs text-muted">Your guest progress is merged into your account when you sign in.</p>
    </div>
  );
}
