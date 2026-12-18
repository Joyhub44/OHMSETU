"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mulberry32 } from "@/lib/games/rng";
import { DIFFICULTY_MULT } from "@/lib/games/catalog";
import { makeDeck, memoryScore } from "@/lib/games/symbols";
import { SchematicSymbol } from "@/components/visuals/Symbol";
import type { GameProps } from "./GameShell";

export function SymbolMatch({ seed, difficulty, onFinish }: GameProps) {
  const deck = useMemo(() => makeDeck(mulberry32(seed), difficulty), [seed, difficulty]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [secs, setSecs] = useState(0);
  const finished = useRef(false);
  const pairs = deck.length / 2;

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => (finished.current ? s : s + 1)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (matched.size === pairs && !finished.current) {
      finished.current = true;
      onFinish(memoryScore(pairs, moves, secs, DIFFICULTY_MULT[difficulty]), `${pairs} pairs in ${moves} moves and ${secs} s.`);
    }
  }, [matched, pairs, moves, secs, difficulty, onFinish]);

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || matched.has(deck[i].pair)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => deck[k]);
      if (a.pair === b.pair) {
        setMatched((m) => new Set(m).add(a.pair));
        setOpen([]);
      } else {
        setTimeout(() => setOpen([]), 800);
      }
    }
  };

  const cols = deck.length <= 12 ? "grid-cols-3 sm:grid-cols-4" : "grid-cols-4 sm:grid-cols-5";

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex justify-between text-sm text-muted">
        <span>
          Pairs {matched.size}/{pairs}
        </span>
        <span>
          Moves {moves} · {secs} s
        </span>
      </div>
      <div className={`mt-4 grid gap-3 ${cols}`}>
        {deck.map((c, i) => {
          const up = open.includes(i) || matched.has(c.pair);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => flip(i)}
              aria-label={up ? (c.face === "symbol" ? `Symbol: ${c.label}` : c.label) : "Hidden card"}
              className={`flex aspect-[4/3] items-center justify-center rounded-xl border p-2 text-center text-xs transition-all ${
                matched.has(c.pair) ? "border-emerald-ohm/60 bg-emerald-ohm/10" : up ? "border-cyan-ohm bg-navy-800" : "border-line bg-navy-900 hover:border-cyan-ohm/50"
              }`}
            >
              {up ? (
                c.face === "symbol" ? (
                  <SchematicSymbol kind={c.pair} className="h-full max-h-16 w-full text-cyan-ohm" />
                ) : (
                  <span className="font-medium text-ink">{c.label}</span>
                )
              ) : (
                <span className="font-[family-name:var(--font-display)] text-lg text-cyan-ohm/40">Ω</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
