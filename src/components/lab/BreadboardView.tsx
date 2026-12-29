"use client";

import { COLS, MAIN_ROWS, parseHole, type Part } from "@/lib/lab/breadboard";
import { encodeBands, colorByName } from "@/lib/resistor";
import { LED_COLORS } from "@/lib/sim/models";
import type { SolveResult } from "@/lib/sim/solver";

export const PITCH = 22;
const X0 = 46;
const ROW_Y: Record<string, number> = {
  tp: 30, tn: 52,
  a: 96, b: 118, c: 140, d: 162, e: 184,
  f: 228, g: 250, h: 272, i: 294, j: 316,
  bp: 360, bn: 382,
};
export const BOARD_W = X0 + COLS * PITCH + 20;
export const BOARD_H = 410;

export function holePos(hole: string): { x: number; y: number } {
  const p = parseHole(hole)!;
  return { x: X0 + (p.col - 1) * PITCH, y: ROW_Y[p.row] };
}

const ALL_ROWS = ["tp", "tn", ...MAIN_ROWS, "bp", "bn"];

export function BreadboardView({
  parts,
  result,
  selectedId,
  pending,
  hoverHole,
  probes,
  occupied,
  onHoleClick,
  onHoleHover,
  onPartClick,
  supplyOn,
  supplyVoltage,
}: {
  parts: Part[];
  result: SolveResult | null;
  selectedId: string | null;
  pending: string[];
  hoverHole: string | null;
  probes: { red: string | null; black: string | null };
  occupied: Map<string, string>;
  onHoleClick: (hole: string) => void;
  onHoleHover: (hole: string | null) => void;
  onPartClick: (id: string) => void;
  supplyOn: boolean;
  supplyVoltage: number;
}) {
  const current = (id: string) => (result?.ok ? result.elements[id]?.current ?? 0 : 0);

  return (
    <svg
      viewBox={`-30 0 ${BOARD_W + 30} ${BOARD_H}`}
      className="min-w-[760px] select-none"
      role="application"
      aria-label="Virtual breadboard. Select a tool, then click holes to place component legs."
      onMouseLeave={() => onHoleHover(null)}
    >
      {/* Board body */}
      <rect x={X0 - 22} y="10" width={COLS * PITCH + 24} height={BOARD_H - 20} rx="10" fill="#e9e6dc" />
      <rect x={X0 - 22} y="200" width={COLS * PITCH + 24} height="12" fill="#d8d4c7" />
      {/* Rails */}
      {[
        ["tp", "#d7261e"],
        ["tn", "#1e56d7"],
        ["bp", "#d7261e"],
        ["bn", "#1e56d7"],
      ].map(([r, c]) => (
        <g key={r}>
          <line x1={X0 - 10} x2={X0 + (COLS - 1) * PITCH + 10} y1={ROW_Y[r] + (r.endsWith("p") ? -11 : 11)} y2={ROW_Y[r] + (r.endsWith("p") ? -11 : 11)} stroke={c} strokeWidth="2" />
          <text x={X0 - 16} y={ROW_Y[r] + 4} fontSize="12" fontWeight="bold" fill={c} textAnchor="middle">
            {r.endsWith("p") ? "+" : "−"}
          </text>
        </g>
      ))}
      {/* Row letters and column numbers */}
      {MAIN_ROWS.map((r) => (
        <text key={r} x={X0 - 16} y={ROW_Y[r] + 4} fontSize="10" fill="#8b8573" textAnchor="middle">
          {r}
        </text>
      ))}
      {Array.from({ length: COLS }, (_, i) => i + 1)
        .filter((c) => c === 1 || c % 5 === 0)
        .map((c) => (
          <text key={c} x={X0 + (c - 1) * PITCH} y="80" fontSize="9" fill="#8b8573" textAnchor="middle">
            {c}
          </text>
        ))}

      {/* Supply */}
      <g aria-label={`DC supply ${supplyVoltage} volts ${supplyOn ? "on" : "off"}`}>
        <rect x="-26" y="22" width="40" height="40" rx="6" fill="#0f1d42" stroke={supplyOn ? "#22d3ee" : "#475569"} />
        <text x="-6" y="40" fontSize="9" fill="#e6edf7" textAnchor="middle">DC</text>
        <text x="-6" y="53" fontSize="9" fill={supplyOn ? "#22d3ee" : "#94a3b8"} textAnchor="middle" fontFamily="monospace">
          {supplyVoltage}V
        </text>
        <path d={`M14 30 H${X0 - 4}`} stroke="#d7261e" strokeWidth="2.5" />
        <path d={`M14 52 H${X0 - 4}`} stroke="#1e293b" strokeWidth="2.5" />
      </g>

      {/* Holes */}
      {ALL_ROWS.map((r) =>
        Array.from({ length: COLS }, (_, i) => {
          const hole = `${r}${i + 1}`;
          const { x, y } = holePos(hole);
          const isPending = pending.includes(hole);
          const isHover = hoverHole === hole;
          return (
            <g key={hole} onClick={() => onHoleClick(hole)} onMouseEnter={() => onHoleHover(hole)} style={{ cursor: "crosshair" }}>
              <title>{hole}</title>
              {/* Larger invisible target, so holes are easy to tap on a phone */}
              <rect x={x - 11} y={y - 11} width="22" height="22" fill="transparent" />
              <rect
              x={x - 5}
              y={y - 5}
              width="10"
              height="10"
              rx="2"
              fill={isPending ? "#22d3ee" : occupied.has(hole) ? "#2b2a26" : "#4a473f"}
              stroke={isHover ? "#22d3ee" : "none"}
              strokeWidth="2"
              />
            </g>
          );
        }),
      )}

      {/* Parts */}
      {parts.map((p) => (
        <PartGlyph key={p.id} part={p} current={current(p.id)} selected={selectedId === p.id} onClick={() => onPartClick(p.id)} />
      ))}

      {/* Probes */}
      {(["red", "black"] as const).map((k) => {
        const h = probes[k];
        if (!h) return null;
        const { x, y } = holePos(h);
        return (
          <g key={k} pointerEvents="none">
            <path d={`M${x} ${y} l-6 -18 h12 z`} fill={k === "red" ? "#ef4444" : "#111827"} stroke="#fff" strokeWidth="1" />
            <text x={x} y={y - 22} fontSize="9" textAnchor="middle" fill={k === "red" ? "#ef4444" : "#e6edf7"} fontWeight="bold">
              {k === "red" ? "V+" : "COM"}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Leg({ x1, y1, x2, y2, flowing }: { x1: number; y1: number; x2: number; y2: number; flowing: boolean }) {
  return (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9aa3b5" strokeWidth="2.5" strokeLinecap="round" />
      {flowing && <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fde047" strokeWidth="1.5" className="current-flow" />}
    </>
  );
}

function PartGlyph({ part, current, selected, onClick }: { part: Part; current: number; selected: boolean; onClick: () => void }) {
  const pts = part.pins.map(holePos);
  const flowing = Math.abs(current) > 1e-5;
  const sel = selected ? "#22d3ee" : "transparent";
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const [a, b] = pts;
  const ang = b ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI : 0;
  const common = {
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onClick();
    },
    style: { cursor: "pointer" },
    role: "button",
    "aria-label": `${part.id}${part.type === "switch" ? (part.props.closed ? " pressed" : " released") : ""}`,
  };

  if (part.type === "wire") {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / (len || 1);
    const ny = dx / (len || 1);
    const bulge = Math.min(30, len * 0.25);
    const d = `M${a.x} ${a.y} Q${(a.x + b.x) / 2 + nx * bulge} ${(a.y + b.y) / 2 + ny * bulge} ${b.x} ${b.y}`;
    return (
      <g {...common}>
        <path d={d} stroke={sel} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d={d} stroke={part.props.wireColor ?? "#22d3ee"} strokeWidth="4" fill="none" strokeLinecap="round" />
        {flowing && <path d={d} stroke="#fde047" strokeWidth="1.5" fill="none" className="current-flow" />}
        <circle cx={a.x} cy={a.y} r="3.5" fill={part.props.wireColor ?? "#22d3ee"} />
        <circle cx={b.x} cy={b.y} r="3.5" fill={part.props.wireColor ?? "#22d3ee"} />
      </g>
    );
  }

  if (part.type === "npn") {
    return (
      <g {...common}>
        {pts.map((p, i) => (
          <Leg key={i} x1={p.x} y1={p.y} x2={mx + (i - 1) * 7} y2={my - 18} flowing={flowing && i !== 1} />
        ))}
        <path d={`M${mx - 13} ${my - 16} V${my - 34} A13 13 0 0 1 ${mx + 13} ${my - 34} V${my - 16} Z`} fill="#1f2937" stroke={selected ? "#22d3ee" : "#475569"} strokeWidth="2" />
        <text x={mx} y={my - 24} fontSize="7" fill="#e6edf7" textAnchor="middle">{part.id}</text>
        {["C", "B", "E"].map((l, i) => (
          <text key={l} x={pts[i].x} y={pts[i].y + 14} fontSize="8" fill="#334155" textAnchor="middle" fontWeight="bold">{l}</text>
        ))}
      </g>
    );
  }

  const bodyLen = 30;
  const start = { x: mx - (Math.cos((ang * Math.PI) / 180) * bodyLen) / 2, y: my - (Math.sin((ang * Math.PI) / 180) * bodyLen) / 2 };
  const end = { x: mx + (Math.cos((ang * Math.PI) / 180) * bodyLen) / 2, y: my + (Math.sin((ang * Math.PI) / 180) * bodyLen) / 2 };

  let body: React.ReactNode = null;
  switch (part.type) {
    case "resistor": {
      const bands = encodeBands(part.props.resistance ?? 1000) ?? encodeBands(Number((part.props.resistance ?? 1000).toPrecision(2)));
      body = (
        <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
          <rect x="-15" y="-5.5" width="30" height="11" rx="5" fill="#d8c29a" stroke={selected ? "#22d3ee" : "#a88f62"} strokeWidth={selected ? 2 : 1} />
          {bands?.map((c, i) => (
            <rect key={i} x={-10 + i * 5 + (i === 3 ? 3 : 0)} y="-5.5" width="2.6" height="11" fill={colorByName(c).hex} />
          ))}
        </g>
      );
      break;
    }
    case "led": {
      const color = LED_COLORS.find((c) => c.key === part.props.color) ?? LED_COLORS[0];
      const glow = Math.max(0, Math.min(1, current / 0.02));
      body = (
        <g>
          {glow > 0.02 && <circle cx={mx} cy={my} r={10 + 16 * glow} fill={color.hex} opacity={0.35 * glow} />}
          <circle cx={mx} cy={my} r="9" fill={color.hex} opacity={0.35 + 0.65 * glow} stroke={selected ? "#22d3ee" : color.hex} strokeWidth="2" />
          <text x={a.x + (mx - a.x) * 0.55} y={a.y + (my - a.y) * 0.55 - 6} fontSize="9" fill="#166534" fontWeight="bold" textAnchor="middle">+</text>
        </g>
      );
      break;
    }
    case "diode":
    case "zener":
      body = (
        <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
          <rect x="-13" y="-5" width="26" height="10" rx="3" fill={part.type === "zener" ? "#7c2d12" : "#cbd5e1"} opacity={part.type === "diode" ? 0.6 : 1} stroke={selected ? "#22d3ee" : "#334155"} strokeWidth={selected ? 2 : 1} />
          <rect x="7" y="-5" width="3.5" height="10" fill="#111827" />
        </g>
      );
      break;
    case "capacitor":
      body = (
        <g transform={`translate(${mx} ${my}) rotate(${ang})`}>
          <rect x="-13" y="-8" width="26" height="16" rx="4" fill="#1e3a8a" stroke={selected ? "#22d3ee" : "#1e40af"} strokeWidth={selected ? 2 : 1} />
          <rect x="7" y="-8" width="5" height="16" fill="#93c5fd" />
          <text x="9.5" y="3" fontSize="8" fill="#1e3a8a" textAnchor="middle" fontWeight="bold">−</text>
        </g>
      );
      break;
    case "switch":
      body = (
        <g>
          <rect x={mx - 10} y={my - 10} width="20" height="20" rx="3" fill="#1f2937" stroke={selected ? "#22d3ee" : "#475569"} strokeWidth="2" />
          <circle cx={mx} cy={my} r="6" fill={part.props.closed ? "#10b981" : "#6b7280"} />
        </g>
      );
      break;
  }
  return (
    <g {...common}>
      <Leg x1={a.x} y1={a.y} x2={start.x} y2={start.y} flowing={flowing} />
      <Leg x1={end.x} y1={end.y} x2={b.x} y2={b.y} flowing={flowing} />
      {body}
      <text x={mx} y={my + 20} fontSize="8" fill="#334155" textAnchor="middle" fontWeight="bold">{part.id}</text>
    </g>
  );
}
