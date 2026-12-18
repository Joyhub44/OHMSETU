/** Hand-drawn schematics for the Circuit Rescue scenarios, with labelled test points. */

const W = { stroke: "#9fb3c8", strokeWidth: 2, fill: "none" } as const;

function Res({ x, y, vertical = false, label }: { x: number; y: number; vertical?: boolean; label: string }) {
  return vertical ? (
    <g>
      <rect x={x - 8} y={y} width="16" height="44" rx="2" {...W} stroke="#22d3ee" />
      <text x={x + 14} y={y + 26} className="fill-ink text-[11px]">{label}</text>
    </g>
  ) : (
    <g>
      <rect x={x} y={y - 8} width="44" height="16" rx="2" {...W} stroke="#22d3ee" />
      <text x={x + 22} y={y - 14} textAnchor="middle" className="fill-ink text-[11px]">{label}</text>
    </g>
  );
}

function Led({ x, y, label, up = false }: { x: number; y: number; label: string; up?: boolean }) {
  // Vertical LED, anode on top (current flows downwards) unless `up`.
  const tri = up ? `${x - 10},${y + 24} ${x + 10},${y + 24} ${x},${y + 8}` : `${x - 10},${y + 8} ${x + 10},${y + 8} ${x},${y + 24}`;
  const bar = up ? y + 8 : y + 24;
  return (
    <g>
      <polygon points={tri} fill="#ff3b3b33" stroke="#ff6b6b" strokeWidth="2" />
      <line x1={x - 10} y1={bar} x2={x + 10} y2={bar} stroke="#ff6b6b" strokeWidth="2" />
      <path d={`M${x + 12} ${y + 10} l8 -6 M${x + 14} ${y + 18} l8 -6`} stroke="#ff6b6b" strokeWidth="1.5" />
      <text x={x + 26} y={y + 20} className="fill-ink text-[11px]">{label}</text>
    </g>
  );
}

function Battery({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <line x1={x - 14} y1={y} x2={x + 14} y2={y} stroke="#f5d90a" strokeWidth="3" />
      <line x1={x - 8} y1={y + 8} x2={x + 8} y2={y + 8} stroke="#f5d90a" strokeWidth="3" />
      <text x={x - 20} y={y + 8} textAnchor="end" className="fill-ink text-[11px]">{label}</text>
      <text x={x + 18} y={y - 2} className="fill-muted text-[10px]">+</text>
    </g>
  );
}

function TP({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="5" fill="#10b981" />
      <text x={x + 8} y={y - 6} className="fill-emerald-ohm text-[11px] font-semibold">{label}</text>
    </g>
  );
}

function Gnd({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 12} ${y} h24 M${x - 7} ${y + 5} h14 M${x - 3} ${y + 10} h6`} stroke="#9fb3c8" strokeWidth="2" />;
}

export function RescueSchematic({ id }: { id: string }) {
  if (id === "led-indicator")
    return (
      <svg viewBox="0 0 320 200" className="w-full max-w-md" role="img" aria-label="Schematic: 5 V supply, R1 330 ohm, red LED to ground">
        <path d="M60 40 V80 M60 88 V170 H230 V150 M60 40 H110 M154 40 H230 V90 M230 122 V150" {...W} />
        <Battery x={60} y={80} label="5 V" />
        <Res x={110} y={40} label="R1 330 Ω" />
        <Led x={230} y={92} label="D1 red" />
        <line x1="230" y1="116" x2="230" y2="150" {...W} />
        <TP x={60} y={40} label="TP1" />
        <TP x={230} y={70} label="TP2" />
        <Gnd x={145} y={170} />
      </svg>
    );
  if (id === "divider")
    return (
      <svg viewBox="0 0 320 220" className="w-full max-w-md" role="img" aria-label="Schematic: 9 V supply, R1 10k over R2 4.7k divider">
        <path d="M60 40 V90 M60 98 V190 H200 V160 M60 40 H200 V60 M200 104 V116 M200 160 V160 M200 110 H270" {...W} />
        <Battery x={60} y={90} label="9 V" />
        <Res x={200} y={60} vertical label="R1 10 kΩ" />
        <Res x={200} y={116} vertical label="R2 4.7 kΩ" />
        <text x={274} y={114} className="fill-muted text-[11px]">→ ADC</text>
        <TP x={60} y={40} label="TP1" />
        <TP x={200} y={110} label="" />
        <text x={150} y={106} className="fill-emerald-ohm text-[11px] font-semibold">TP2</text>
        <Gnd x={130} y={190} />
      </svg>
    );
  return (
    <svg viewBox="0 0 360 240" className="w-full max-w-lg" role="img" aria-label="Schematic: NPN transistor LED driver with base resistor RB and collector resistor RC">
      <path d="M40 30 V100 M40 108 V215 H260 V190 M40 30 H260 V40 M260 84 V96 M260 128 V150 M40 30 H40 M120 30 V40 M120 84 V170 H232" {...W} />
      <Battery x={40} y={100} label="5 V" />
      <Res x={260} y={40} vertical label="RC 330 Ω" />
      <Res x={120} y={40} vertical label="RB 10 kΩ" />
      <Led x={260} y={98} label="D1" />
      <line x1="260" y1="122" x2="260" y2="150" {...W} />
      {/* NPN */}
      <circle cx="252" cy="170" r="22" {...W} />
      <line x1="240" y1="158" x2="240" y2="182" stroke="#9fb3c8" strokeWidth="3" />
      <path d="M240 164 L260 150 M240 176 L260 190" {...W} />
      <path d="M254 186 l6 4 l-7 1" fill="#9fb3c8" stroke="#9fb3c8" />
      <line x1="232" y1="170" x2="240" y2="170" {...W} />
      <text x={282} y={176} className="fill-ink text-[11px]">Q1 BC547B</text>
      <text x={130} y={100} className="fill-muted text-[10px]">(switch closed)</text>
      <TP x={160} y={170} label="TP1" />
      <TP x={260} y={92} label="TP2" />
      <TP x={260} y={140} label="TP3" />
      <Gnd x={150} y={215} />
    </svg>
  );
}
