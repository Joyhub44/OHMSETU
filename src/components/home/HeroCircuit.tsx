"use client";

import { useMemo, useState } from "react";
import { solveCircuit } from "@/lib/sim/solver";
import { LED_COLORS, ledModel } from "@/lib/sim/models";
import { formatSI } from "@/lib/format";
import { colorByName, e12Range, encodeBands } from "@/lib/resistor";

const VALUES = e12Range(47, 10_000);

/** Live hero widget: a real solver run of a 5 V supply, resistor and LED, drawn as bench parts. */
export function HeroCircuit() {
  const [index, setIndex] = useState(VALUES.indexOf(220));
  const [color, setColor] = useState("red");
  const R = VALUES[index];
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
  const glow = Math.min(1, Math.sqrt(i / 0.02));
  const bands = encodeBands(R) ?? [];

  return (
    <div>
      <svg viewBox="0 0 600 330" className="w-full overflow-visible" role="img" aria-label={`5 volt supply, ${formatSI(R, "Ω")} resistor and ${led.label} LED carrying ${formatSI(i, "A")}`}>
        <defs>
          <radialGradient id="hero-glow">
            <stop offset="0" stopColor={led.hex} stopOpacity={0.75 * glow} />
            <stop offset="0.45" stopColor={led.hex} stopOpacity={0.22 * glow} />
            <stop offset="1" stopColor={led.hex} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efdcb2" />
            <stop offset="0.45" stopColor="#d9be85" />
            <stop offset="1" stopColor="#a98a50" />
          </linearGradient>
          <linearGradient id="hero-psu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3f5f8" />
            <stop offset="1" stopColor="#c9d1dc" />
          </linearGradient>
        </defs>

        {/* Light thrown by the LED */}
        <circle cx="500" cy="118" r="150" fill="url(#hero-glow)" />

        {/* Wires */}
        <g fill="none" strokeLinecap="round">
          <path d="M72 226 C72 296 206 300 206 206 L206 104 Q206 78 232 78 H252" stroke="#071226" strokeOpacity="0.45" strokeWidth="9" transform="translate(3 6)" />
          <path d="M72 226 C72 296 206 300 206 206 L206 104 Q206 78 232 78 H252" stroke="#d63a32" strokeWidth="8" />
          <path d="M516 206 V262 Q516 300 478 300 H170 C130 300 122 270 122 226" stroke="#071226" strokeOpacity="0.45" strokeWidth="9" transform="translate(3 6)" />
          <path d="M516 206 V262 Q516 300 478 300 H170 C130 300 122 270 122 226" stroke="#50648a" strokeWidth="8" />
          {/* Bare component leads */}
          <path d="M248 78 H424 Q440 78 440 94 V200 Q440 222 462 222 Q484 222 484 200 V150" stroke="#b9c3d1" strokeWidth="4" />
          <path d="M516 210 V150" stroke="#b9c3d1" strokeWidth="4" />
        </g>
        {i > 1e-4 && (
          <path
            d="M72 226 C72 296 206 300 206 206 L206 104 Q206 78 232 78 H424 Q440 78 440 94 V200 Q440 222 462 222 Q484 222 484 200 V150"
            className="current-flow"
            style={{ animationDuration: `${Math.max(0.35, 2.6 - i * 100)}s` }}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.8"
            strokeWidth="2.5"
          />
        )}
        {i > 1e-4 && (
          <path d="M516 158 V262 Q516 300 478 300 H170 C130 300 122 270 122 226" className="current-flow" style={{ animationDuration: `${Math.max(0.35, 2.6 - i * 100)}s` }} fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="2.5" />
        )}

        {/* Bench supply. Its ammeter shows the solved current. */}
        <rect x="24" y="72" width="150" height="172" rx="10" fill="#071226" opacity="0.4" transform="translate(4 8)" />
        <rect x="24" y="72" width="150" height="172" rx="10" fill="url(#hero-psu)" />
        <rect x="38" y="88" width="122" height="84" rx="5" fill="#0c1626" />
        <g fontFamily="var(--font-mono)" fontWeight="500" textAnchor="end">
          <text x="150" y="121" fontSize="24" fill="#9fe3b8">5.00 V</text>
          <text x="150" y="156" fontSize="24" fill="#ffd27a">{(i * 1000).toFixed(1)} mA</text>
        </g>
        <circle cx="72" cy="218" r="13" fill="#c22f28" />
        <circle cx="72" cy="218" r="5" fill="#5e120e" />
        <circle cx="122" cy="218" r="13" fill="#2b3648" />
        <circle cx="122" cy="218" r="5" fill="#0a111d" />
        <text x="72" y="198" textAnchor="middle" fontSize="16" fontWeight="600" fill="#2b3648">+</text>
        <text x="122" y="198" textAnchor="middle" fontSize="16" fontWeight="600" fill="#2b3648">−</text>

        {/* Resistor, with the real colour bands for its value */}
        <path d="M268 78 C268 54 288 56 300 60 H376 C388 56 408 54 408 78 C408 102 388 100 376 96 H300 C288 100 268 102 268 78 Z" fill="url(#hero-body)" />
        {bands.map((b, k) => (
          <rect key={k} x={[284, 308, 328, 384][k]} y={k === 0 || k === 3 ? 58 : 60} width="10" height={k === 0 || k === 3 ? 40 : 36} fill={colorByName(b).hex} />
        ))}
        <text x="338" y="38" textAnchor="middle" fontSize="19" fontWeight="600" fill="#ffffff">{formatSI(R, "Ω")}</text>

        {/* LED: the long leg is the anode */}
        <path d="M466 148 V92 C466 44 534 44 534 92 V148 Z" fill={led.hex} fillOpacity={0.3 + 0.7 * glow} />
        <path d="M480 146 V120 L494 112 V146 Z M506 146 V104 H522 V146 Z" fill="#ffffff" fillOpacity="0.35" />
        <path d="M476 128 V94 C476 72 490 64 500 63" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
        <rect x="458" y="144" width="84" height="13" rx="3" fill={led.hex} fillOpacity={0.45 + 0.55 * glow} />
      </svg>

      <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-[1fr_auto]">
        <label className="block text-sm">
          <span className="flex justify-between">
            <span>Drag to change the resistor</span>
            <span className="font-mono text-heading">{formatSI(R, "Ω")}</span>
          </span>
          <input type="range" min={0} max={VALUES.length - 1} value={index} onChange={(e) => setIndex(Number(e.target.value))} className="mt-2 h-6 w-full" aria-label="Resistor value" aria-valuetext={formatSI(R, "Ω")} />
        </label>
        <div>
          <p className="text-sm">LED colour</p>
          <div className="mt-1.5 flex gap-1.5">
            {LED_COLORS.map((c) => (
              <button key={c.key} type="button" onClick={() => setColor(c.key)} aria-pressed={color === c.key} aria-label={`${c.label} LED`} className={`grid h-8 w-8 place-items-center rounded-full border-2 ${color === c.key ? "border-heading" : "border-transparent"}`}>
                <span className="h-5 w-5 rounded-full" style={{ background: c.hex }} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 border-t border-line pt-3 text-sm">
        {[
          { l: "LED current", v: formatSI(i, "A"), c: over ? "text-danger" : "text-heading" },
          { l: "LED voltage", v: formatSI(res.elements.D1?.voltage ?? 0, "V"), c: "text-heading" },
          { l: "Resistor power", v: formatSI(res.elements.R1?.power ?? 0, "W"), c: "text-heading" },
        ].map((x) => (
          <div key={x.l}>
            <dt>{x.l}</dt>
            <dd className={`font-mono text-base font-medium ${x.c}`}>{x.v}</dd>
          </div>
        ))}
      </dl>
      <p className={`mt-2 min-h-10 text-sm ${over ? "text-danger" : ""}`} aria-live="polite">
        {over ? `Too much current: above the typical ${led.maxCurrent * 1000} mA limit, a real LED would overheat.` : "Computed live by the same circuit solver as the Virtual Lab, using typical LED voltages."}
      </p>
    </div>
  );
}
