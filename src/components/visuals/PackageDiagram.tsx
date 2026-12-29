"use client";

import { useState } from "react";
import type { ComponentProfile } from "@/data/types";

/** Interactive physical package + pin configuration view. Hover or tap a pin to see its role. */
export function PackageDiagram({ component }: { component: ComponentProfile }) {
  const [active, setActive] = useState<number | null>(null);
  const { pins } = component;
  const type = component.package.type;
  const pin = active !== null ? pins[active] : null;

  const pinProps = (i: number) => ({
    onMouseEnter: () => setActive(i),
    onFocus: () => setActive(i),
    onClick: () => setActive(i),
    tabIndex: 0,
    role: "button" as const,
    "aria-label": `Pin ${pins[i].num}: ${pins[i].name}`,
    style: { cursor: "pointer" },
  });
  const hl = (i: number) => (active === i ? "var(--color-cyan-ohm)" : "#9aa7c7");

  let svg: React.ReactNode;
  if (type === "dip-8" || type === "dip-14" || type === "dip-28") {
    const n = pins.length;
    const perSide = n / 2;
    const h = perSide * 28 + 20;
    svg = (
      <svg viewBox={`0 0 320 ${h}`} className="w-full max-w-sm">
        <rect x="110" y="6" width="100" height={h - 12} rx="6" fill="#1b2338" stroke="#2c3a5f" />
        <path d="M150 6 A10 10 0 0 0 170 6" fill="#0b1634" stroke="#2c3a5f" />
        <circle cx="124" cy="22" r="4" fill="#3a4a72" />
        <text x="160" y={h / 2} textAnchor="middle" fill="#cbd5e1" fontSize="12" fontFamily="monospace" transform={`rotate(-90 160 ${h / 2})`}>
          {component.partNumber ?? component.name.split(" ")[0]}
        </text>
        {pins.map((p, i) => {
          const left = i < perSide;
          const row = left ? i : n - 1 - i;
          const y = 24 + row * 28;
          return (
            <g key={p.num} {...pinProps(i)}>
              <rect x={left ? 94 : 210} y={y - 6} width="16" height="12" fill={hl(i)} rx="2" />
              <text x={left ? 88 : 232} y={y + 4} textAnchor={left ? "end" : "start"} fontSize="12" fill={active === i ? "var(--color-cyan-ohm)" : "var(--color-ink)"} fontFamily="monospace">
                {left ? `${p.name} ${p.num}` : `${p.num} ${p.name}`}
              </text>
            </g>
          );
        })}
      </svg>
    );
  } else if (type === "to-92" || type === "to-220") {
    const isTo220 = type === "to-220";
    svg = (
      <svg viewBox="0 0 240 230" className="w-full max-w-xs">
        {isTo220 ? (
          <>
            <rect x="70" y="10" width="100" height="40" rx="4" fill="#9aa3b5" />
            <circle cx="120" cy="30" r="9" fill="#0b1634" />
            <rect x="65" y="50" width="110" height="70" rx="4" fill="#1b2338" stroke="#2c3a5f" />
          </>
        ) : (
          <path d="M70 110 V50 A50 50 0 0 1 170 50 V110 Z" fill="#1b2338" stroke="#2c3a5f" />
        )}
        <text x="120" y={isTo220 ? 92 : 88} textAnchor="middle" fontSize="11" fill="#cbd5e1" fontFamily="monospace">
          {component.partNumber?.split(" ")[0] ?? ""}
        </text>
        {pins.slice(0, 3).map((p, i) => {
          const x = 90 + i * 30;
          return (
            <g key={p.num} {...pinProps(i)}>
              <rect x={x - 3} y="120" width="6" height="70" fill={hl(i)} />
              <text x={x} y="208" textAnchor="middle" fontSize="12" fill={active === i ? "var(--color-cyan-ohm)" : "var(--color-ink)"} fontFamily="monospace">
                {p.name.match(/\(([^)]+)\)/)?.[1] ?? p.name.split(" ")[0]}
              </text>
            </g>
          );
        })}
        <text x="120" y="226" textAnchor="middle" fontSize="10" fill="#94a3c4">
          front view, leads down
        </text>
      </svg>
    );
  } else if (pins.length === 2) {
    const polar = ["do-41", "led-5mm", "radial"].includes(type);
    svg = (
      <svg viewBox="0 0 300 120" className="w-full max-w-sm">
        <g {...pinProps(0)}>
          <rect x="10" y="57" width="80" height="6" fill={hl(0)} />
          <text x="40" y="45" textAnchor="middle" fontSize="12" fill={active === 0 ? "var(--color-cyan-ohm)" : "var(--color-ink)"}>
            {pins[0].name}
          </text>
        </g>
        {type === "led-5mm" ? (
          <>
            <path d="M90 35 H170 A25 25 0 0 1 170 85 H90 Z" fill="#ff3b3b" opacity="0.85" />
            <rect x="86" y="30" width="8" height="60" fill="#c62828" />
          </>
        ) : type === "radial" || type === "disc" ? (
          <rect x="90" y="30" width="120" height="60" rx="12" fill={type === "disc" ? "#c2803a" : "#1e3a8a"} />
        ) : (
          <rect x="90" y="40" width="120" height="40" rx="10" fill={type === "do-41" ? "#222" : "#d9c39a"} />
        )}
        {type === "do-41" && <rect x="190" y="40" width="10" height="40" fill="#c0c0c0" />}
        {type === "radial" && <rect x="190" y="30" width="16" height="60" fill="#93c5fd" opacity="0.7" />}
        <g {...pinProps(1)}>
          <rect x="210" y="57" width="80" height="6" fill={hl(1)} />
          <text x="250" y="45" textAnchor="middle" fontSize="12" fill={active === 1 ? "var(--color-cyan-ohm)" : "var(--color-ink)"}>
            {pins[1].name}
          </text>
        </g>
        {polar && (
          <text x="150" y="112" textAnchor="middle" fontSize="10" fill="#94a3c4">
            polarity matters
          </text>
        )}
      </svg>
    );
  } else {
    svg = (
      <svg viewBox="0 0 300 70" className="w-full max-w-sm">
        <rect x="10" y="10" width="280" height="50" rx="8" fill="#0f3b2e" stroke="#14b8a6" />
        <text x="150" y="40" textAnchor="middle" fontSize="13" fill="var(--color-ink)" fontFamily="monospace">
          {component.package.type === "board" ? "Development board" : "Module"} · {pins.length} pin groups
        </text>
      </svg>
    );
  }

  return (
    <div>
      <div className="flex justify-center rounded-xl border border-line bg-navy-950/70 p-4">{svg}</div>
      <div className="mt-3 min-h-14 rounded-xl border border-line bg-navy-900/60 p-3 text-sm" aria-live="polite">
        {pin ? (
          <p>
            <span className="font-mono text-cyan-ohm">Pin {pin.num}</span> · <span className="font-semibold text-ink">{pin.name}</span>
            <span className="text-muted"> — {pin.description}</span>
          </p>
        ) : (
          <p className="text-muted">Hover, tap or tab to a pin to see what it does.</p>
        )}
      </div>
      <table className="mt-3 w-full text-left text-sm">
        <thead>
          <tr className="text-xs text-muted">
            <th className="py-1.5 pr-3 font-medium">Pin</th>
            <th className="py-1.5 pr-3 font-medium">Name</th>
            <th className="py-1.5 font-medium">Function</th>
          </tr>
        </thead>
        <tbody>
          {pins.map((p, i) => (
            <tr
              key={p.num}
              onMouseEnter={() => setActive(i)}
              className={`border-t border-line/60 ${active === i ? "bg-cyan-ohm/5" : ""}`}
            >
              <td className="py-1.5 pr-3 font-mono text-cyan-ohm">{p.num}</td>
              <td className="py-1.5 pr-3 text-ink">{p.name}</td>
              <td className="py-1.5 text-muted">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
