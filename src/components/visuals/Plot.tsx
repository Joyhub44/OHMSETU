"use client";

export interface Series {
  points: Array<[number, number]>;
  color: string;
  label: string;
  dashed?: boolean;
}

/** Lightweight SVG line plot with axes, used by component labs and the oscilloscope. */
export function Plot({
  series,
  xLabel,
  yLabel,
  xDomain,
  yDomain,
  height = 220,
  markers = [],
  formatX = (v) => v.toPrecision(3),
  formatY = (v) => v.toPrecision(3),
  grid = true,
}: {
  series: Series[];
  xLabel: string;
  yLabel: string;
  xDomain?: [number, number];
  yDomain?: [number, number];
  height?: number;
  markers?: Array<{ x: number; y: number; label: string; color?: string }>;
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
  grid?: boolean;
}) {
  const W = 560;
  const H = height;
  const pad = { l: 56, r: 14, t: 12, b: 38 };
  const all = series.flatMap((s) => s.points);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const [x0, x1] = xDomain ?? [Math.min(...xs, 0), Math.max(...xs, 1)];
  const [y0, y1Raw] = yDomain ?? [Math.min(...ys, 0), Math.max(...ys, 1e-12)];
  const y1 = y1Raw === y0 ? y0 + 1 : y1Raw;
  const sx = (x: number) => pad.l + ((x - x0) / (x1 - x0 || 1)) * (W - pad.l - pad.r);
  const sy = (y: number) => H - pad.b - ((Math.min(Math.max(y, y0), y1) - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const ticks = 5;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Plot of ${yLabel} versus ${xLabel}`}>
      <rect x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={H - pad.t - pad.b} fill="#050a18" stroke="#1f2f5c" />
      {grid &&
        Array.from({ length: ticks + 1 }, (_, i) => {
          const fx = x0 + ((x1 - x0) * i) / ticks;
          const fy = y0 + ((y1 - y0) * i) / ticks;
          return (
            <g key={i}>
              <line x1={sx(fx)} x2={sx(fx)} y1={pad.t} y2={H - pad.b} stroke="#14224a" />
              <line x1={pad.l} x2={W - pad.r} y1={sy(fy)} y2={sy(fy)} stroke="#14224a" />
              <text x={sx(fx)} y={H - pad.b + 14} textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="monospace">
                {formatX(fx)}
              </text>
              <text x={pad.l - 6} y={sy(fy) + 3} textAnchor="end" fontSize="10" fill="var(--color-muted)" fontFamily="monospace">
                {formatY(fy)}
              </text>
            </g>
          );
        })}
      {series.map((s) => (
        <polyline
          key={s.label}
          fill="none"
          stroke={s.color}
          strokeWidth="2"
          strokeDasharray={s.dashed ? "5 4" : undefined}
          points={s.points.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(" ")}
        />
      ))}
      {markers.map((m) => (
        <g key={m.label}>
          <circle cx={sx(m.x)} cy={sy(m.y)} r="4" fill={m.color ?? "#fbbf24"} />
          <text x={sx(m.x) + 6} y={sy(m.y) - 6} fontSize="10" fill={m.color ?? "#fbbf24"} fontFamily="monospace">
            {m.label}
          </text>
        </g>
      ))}
      <text x={(W + pad.l) / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
        {xLabel}
      </text>
      <text x={12} y={H / 2} textAnchor="middle" fontSize="11" fill="var(--color-muted)" transform={`rotate(-90 12 ${H / 2})`}>
        {yLabel}
      </text>
      <g>
        {series.map((s, i) => (
          <g key={s.label} transform={`translate(${pad.l + 8 + i * 130}, ${pad.t + 10})`}>
            <line x1="0" x2="14" y1="0" y2="0" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "4 3" : undefined} />
            <text x="18" y="3" fontSize="10" fill="#cbd5e1">
              {s.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
