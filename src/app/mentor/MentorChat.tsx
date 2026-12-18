"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, Eraser, Send, Sparkles, Square, TriangleAlert, User } from "lucide-react";
import { MENTOR_MODES, type MentorMode } from "@/lib/mentor/prompt";
import { MAX_MESSAGE_CHARS, MAX_MESSAGES } from "@/lib/mentor/schema";
import { getComponent } from "@/data/components";
import { Markdown } from "@/components/mentor/Markdown";
import { Badge, Button } from "@/components/ui/primitives";
import { useApp } from "@/lib/app-state";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const STORAGE = "ohmsetu:mentor:v1";

const STARTERS: Record<MentorMode, string[]> = {
  mentor: [
    "Explain voltage, current and resistance with a water analogy, then tell me where the analogy breaks.",
    "How do I choose a resistor for a blue LED on a 5 V Arduino pin?",
    "What is the difference between a BJT and a MOSFET as a switch?",
    "Why does a capacitor charge to 63% in one time constant?",
  ],
  project: [
    "A soil-moisture alarm for my balcony plants using an ESP32 and a buzzer.",
    "A battery-powered night light that turns on automatically in the dark, no microcontroller.",
    "A room temperature logger with an Arduino Uno and DHT22 that shows readings on the serial monitor.",
  ],
  debug: [
    "My LED does not light. 5 V supply, 220 Ω resistor, red LED. I measure 5 V across the LED.",
    "My NE555 astable output stays high. R1 = 1 kΩ, R2 = 10 kΩ, C = 10 µF, 9 V battery.",
    "My 7805 regulator gets very hot with a 12 V input and a 400 mA load. Is that normal?",
  ],
};

export function MentorChat({
  initialMode,
  topic,
  component,
  lesson,
  project,
}: {
  initialMode: MentorMode;
  topic?: string;
  component?: string;
  lesson?: string;
  project?: string;
}) {
  const { award } = useApp();
  const [mode, setMode] = useState<MentorMode>(initialMode);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState(topic ? `Teach me about ${topic}.` : "");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const comp = component ? getComponent(component) : undefined;

  useEffect(() => {
    fetch("/api/mentor")
      .then((r) => r.json())
      .then((d: { configured: boolean }) => setConfigured(d.configured))
      .catch(() => setConfigured(false));
    try {
      const saved = localStorage.getItem(STORAGE);
      if (saved && !topic) {
        const parsed = JSON.parse(saved) as { mode: MentorMode; messages: Msg[] };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restore browser-only chat history after mount
        if (Array.isArray(parsed.messages)) setMessages(parsed.messages.slice(-MAX_MESSAGES));
      }
    } catch {
      /* ignore corrupt history */
    }
  }, [topic]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify({ mode, messages: messages.slice(-MAX_MESSAGES) }));
    } catch {
      /* storage full or disabled */
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, mode]);

  const send = async (text: string) => {
    const content = text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!content || busy) return;
    setError(null);
    const history = [...messages, { role: "user" as const, content }].slice(-MAX_MESSAGES);
    // The API requires the conversation to start with a user turn.
    while (history.length && history[0].role !== "user") history.shift();
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, context: { component, lesson, project }, messages: history }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message ?? `Request failed (${res.status}).`);
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: acc }]);
      }
      award(5, "Asked the AI Mentor", `mentor:${new Date().toDateString()}`);
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError((e as Error).message);
        setMessages(history.slice(0, -1));
        setInput(content);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const clear = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="space-y-4">
        <div className="card p-4">
          <p className="text-xs uppercase tracking-widest text-muted">Mode</p>
          <div className="mt-2 grid gap-2">
            {(Object.keys(MENTOR_MODES) as MentorMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${mode === m ? "border-cyan-ohm bg-cyan-ohm/10 text-cyan-ohm" : "border-line text-muted hover:text-ink"}`}
              >
                <span className="font-semibold">{MENTOR_MODES[m].label}</span>
                <span className="mt-0.5 block text-xs opacity-80">{MENTOR_MODES[m].hint}</span>
              </button>
            ))}
          </div>
        </div>
        {comp && (
          <div className="card p-4 text-sm">
            <p className="text-xs uppercase tracking-widest text-muted">Context</p>
            <p className="mt-1 text-ink">{comp.name}</p>
            <p className="mt-1 text-xs text-muted">The mentor is grounded in this part&apos;s OHMSETU profile ({comp.datasheet.manufacturer} datasheet data).</p>
            <Link href={`/components/${comp.slug}`} className="mt-2 inline-block text-xs text-cyan-ohm hover:underline">
              Back to profile
            </Link>
          </div>
        )}
        <div className="card p-4 text-xs text-muted">
          <p className="flex items-center gap-1 font-semibold text-warn">
            <TriangleAlert className="h-3.5 w-3.5" /> Use with care
          </p>
          <p className="mt-1">AI answers can be wrong. Designs are unvalidated until you check datasheets and simulate them in the Virtual Lab. Never work on live mains wiring.</p>
          <p className="mt-2">Conversations are stored in this browser only and sent to Anthropic&apos;s API to generate replies.</p>
        </div>
      </aside>

      <div className="card flex min-h-[560px] flex-col">
        {configured === false && (
          <div className="m-4 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-warn" role="status">
            The AI Mentor is not configured on this deployment. The site owner needs to set <code className="font-mono">ANTHROPIC_API_KEY</code> on the server (see the README). Everything else in OHMSETU works without it.
          </div>
        )}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6" aria-live="polite">
          {messages.length === 0 ? (
            <div className="py-6 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-cyan-ohm" aria-hidden />
              <p className="mt-3 text-lg font-semibold text-heading">{MENTOR_MODES[mode].label}</p>
              <p className="text-sm text-muted">{MENTOR_MODES[mode].hint}</p>
              <div className="mx-auto mt-5 grid max-w-2xl gap-2">
                {STARTERS[mode].map((s) => (
                  <button key={s} type="button" disabled={busy || configured === false} onClick={() => send(s)} className="rounded-lg border border-line px-3 py-2 text-left text-sm text-ink hover:border-cyan-ohm/50 disabled:opacity-50">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${m.role === "user" ? "bg-cyan-ohm/20 text-cyan-ohm" : "bg-emerald-ohm/20 text-emerald-ohm"}`}>
                  {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${m.role === "user" ? "bg-cyan-ohm/10 text-ink" : "bg-navy-800/70 text-ink"}`}>
                  {m.role === "assistant" ? m.content ? <Markdown text={m.content} /> : <span className="animate-pulse text-muted">Thinking…</span> : <p className="whitespace-pre-wrap">{m.content}</p>}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>
        {error && <p className="mx-4 rounded-lg border border-danger/40 bg-danger/10 p-2 text-sm text-danger">{error}</p>}
        <form
          className="flex items-end gap-2 border-t border-line p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <label htmlFor="mentor-input" className="sr-only">
            Message
          </label>
          <textarea
            id="mentor-input"
            value={input}
            maxLength={MAX_MESSAGE_CHARS}
            rows={2}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={MENTOR_MODES[mode].placeholder}
            className="min-h-[48px] flex-1 resize-y rounded-xl border border-line bg-navy-950 px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:border-cyan-ohm focus:outline-none"
          />
          {busy ? (
            <Button variant="secondary" onClick={() => abortRef.current?.abort()} ariaLabel="Stop generating">
              <Square className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="submit" disabled={!input.trim() || configured === false} ariaLabel="Send">
              <Send className="h-4 w-4" />
            </Button>
          )}
          <Button variant="ghost" onClick={clear} ariaLabel="Clear conversation">
            <Eraser className="h-4 w-4" />
          </Button>
        </form>
        <div className="flex flex-wrap items-center gap-2 px-3 pb-3 text-[11px] text-muted">
          <Badge tone="muted">Claude Opus 5.5</Badge>
          <span>Enter to send · Shift+Enter for a new line</span>
        </div>
      </div>
    </div>
  );
}
