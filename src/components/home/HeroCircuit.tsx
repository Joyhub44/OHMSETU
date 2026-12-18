"use client";

import { useMemo, useState } from "react";
import { solveCircuit } from "@/lib/sim/solver";
import { LED_COLORS, ledModel } from "@/lib/sim/models";
import { formatSI } from "@/lib/format";
import { ModeBadge } from "@/components/ui/primitives";
import { logScale } from "@/components/labs/shared";

const SCALE = logScale(47, 10_000);

/** Live hero widget: a real solver run of a 5 V supply, resistor and LED. */
export function HeroCircuit() {
  const [pos, setPos] = useState(SCALE.toPos(220));
  const [color, setColor] = useState("red");
  const R = SCALE.toValue(pos);
  const res = useMemo(
    () =>
      solveCircuit([
        { kind: "V", id: "V1", p: "vcc", n: "0", V: 5 },
        { kind: "R", id: "R1", a: "vcc", b: "a", R },
        { kind: "D", id: "D1", a: "a", k: "0", model: ledModel(color) },
      ]),
    [R, color],
  );
  const led = LED_COLORS.find((c) => c.key === color)!;
  const i = res.elements.D1?.current ?? 0;
  const over = i > led.maxCurrent;
  const glow = Math.min(1, i / 0.02);

  return (
    <div className="card relative overflow-hidden p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-ohm">Try it: a live circuit</p>
        <ModeBadge mode="simulated" />
      </div>
      <svg viewBox="0 0 340 190" className="mt-3 w-full" role="img" aria-label={`5 volt supply, ${formatSI(R, "Ω")} resistor and ${led.label} LED carrying ${formatSI(i, "A")}`}>
        <defs>
          <radialGradient id="hero-glow">
            <stop offset="0%" stopColor={led.hex} stopOpacity={0.9 * glow} />
            <stop offset="100%" stopColor={led.hex} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M50 40 H140 M200 40 H280 V80 M280 120 V160 H50 V110 M50 90 V40" stroke="var(--color-navy-600)" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M50 40 H140 M200 40 H280 V80 M280 120 V160 H50 V110" stroke="#22d3ee" strokeWidth="2" fill="none" strokeDasharray="6 10" className={i > 1e-4 ? "current-flow" : ""} style={{ animationDuration: `${Math.max(0.3, 3 - i * 100)}s` }} />
        <line x1="34" y1="90" x2="66" y2="90" stroke="#f5d90a" strokeWidth="4" />
        <line x1="40" y1="110" x2="60" y2="110" stroke="#f5d90a" strokeWidth="4" />
        <text x="20" y="104" textAnchor="end" fill="var(--color-ink)" fontSize="12">5 V</text>
        <rect x="140" y="28" width="60" height="24" rx="5" fill="#d9c08f" />
        <text x="170" y="22" textAnchor="middle" fill="var(--color-ink)" fontSize="12">{formatSI(R, "Ω")}</text>
        <circle cx="280" cy="100" r="40" fill="url(#hero-glow)" />
        <polygon points="266,82 294,82 280,108" fill={led.hex} fillOpacity={0.25 + 0.75 * glow} stroke={led.hex} strokeWidth="2" />
        <line x1="266" y1="110" x2="294" y2="110" stroke={led.hex} strokeWidth="3" />
      </svg>
      <label className="mt-2 block text-sm">
        <span className="flex justify-between text-muted">
          <span>Resistor</span>
          <span className="font-mono text-ink">{formatSI(R, "Ω")}</span>
        </span>
        <input type="range" min={0} max={1000} value={pos} onChange={(e) => setPos(Number(e.target.value))} className="mt-1 w-full" aria-label="Resistor value" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {LED_COLORS.map((c) => (
          <button key={c.key} type="button" onClick={() => setColor(c.key)} aria-pressed={color === c.key} aria-label={`${c.label} LED`} className={`h-6 w-6 rounded-full border-2 ${color === c.key ? "border-white" : "border-transparent"}`} style={{ background: c.hex }} />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-navy-950/60 p-2">
          <p className="text-muted">LED current</p>
          <p className={`font-mono text-sm ${over ? "text-danger" : "text-emerald-ohm"}`}>{formatSI(i, "A")}</p>
        </div>
        <div className="rounded-lg bg-navy-950/60 p-2">
          <p className="text-muted">LED voltage</p>
          <p className="font-mono text-sm text-ink">{formatSI(res.elements.D1?.voltage ?? 0, "V")}</p>
        </div>
        <div className="rounded-lg bg-navy-950/60 p-2">
          <p className="text-muted">Resistor power</p>
          <p className="font-mono text-sm text-ink">{formatSI(res.elements.R1?.power ?? 0, "W")}</p>
        </div>
      </div>
      <p className={`mt-2 text-xs ${over ? "text-danger" : "text-muted"}`}>{over ? `Above the typical ${led.maxCurrent * 1000} mA rating: a real LED would overheat.` : "Drag the resistor and watch the current change. LED models use typical forward voltages."}</p>
    </div>
  );
}
