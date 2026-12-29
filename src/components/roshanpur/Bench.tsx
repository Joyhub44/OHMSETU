import type { Bench as BenchState, Part, Reading, TrayItem, Wire } from "@/lib/roshanpur/engine";
import type { Mission } from "@/lib/roshanpur/missions";

const BANDS: Record<number, [string, string, string]> = {
  100: ["#8a4b22", "#111", "#8a4b22"],
  220: ["#d22", "#d22", "#8a4b22"],
  330: ["#f80", "#f80", "#8a4b22"],
  470: ["#fd0", "#83c", "#8a4b22"],
  680: ["#26d", "#888", "#8a4b22"],
  1000: ["#8a4b22", "#111", "#d22"],
  2200: ["#d22", "#d22", "#d22"],
};

function Resistor({ ohms }: { ohms: number }) {
  const bands = BANDS[ohms] ?? BANDS[1000];
  return (
    <>
      <path d="M0 16H100" stroke="#c6d3e8" strokeWidth="4" />
      <path d="M18 8q0-6 8-6 6 0 10 4h28q4-4 10-4 8 0 8 6v16q0 6-8 6-6 0-10-4H36q-4 4-10 4-8 0-8-6z" fill="#e8cfa0" />
      <path d="M18 20v4q0 6 8 6 6 0 10-4h28q4 4 10 4 8 0 8-6v-4z" fill="#b98f55" opacity=".6" />
      {bands.map((c, i) => (
        <rect key={i} x={[24, 42, 54][i]} y={i ? 6 : 3} width="6" height={i ? 20 : 26} fill={c} />
      ))}
      <rect x="71" y="3" width="5" height="26" fill="#c9a227" />
    </>
  );
}

function Thing({ id }: { id: string }) {
  switch (id) {
    case "key":
      return <path d="M30 6a10 10 0 1 0 9 14h31v7h6v-7h6v5h6V13H39A10 10 0 0 0 30 6zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" fill="#a9b4c6" fillRule="evenodd" />;
    case "spoon":
      return <path d="M8 16q0-9 15-9 13 0 17 7h52v4H40q-4 7-17 7Q8 25 8 16z" fill="#d5dde9" />;
    case "coin":
      return (
        <>
          <circle cx="50" cy="16" r="14" fill="#d9a63c" />
          <circle cx="50" cy="16" r="10" fill="none" stroke="#9a6f1c" strokeWidth="2" />
        </>
      );
    case "eraser":
      return (
        <>
          <path d="M20 6h60v20H20z" fill="#f3a6b8" />
          <path d="M44 6h36v20H44z" fill="#4d74b8" />
        </>
      );
    case "comb":
      return <path d={`M10 6h80v8H10z${Array.from({ length: 13 }, (_, i) => `M${11 + i * 6} 14h3v13h-3z`).join("")}`} fill="#e06c9b" />;
    case "stick":
      return <path d="M6 18q24-8 44-3t44-3v6q-22 6-44 3T6 24zM56 14l10-10 3 3-8 8z" fill="#9b6a3c" />;
    case "nail":
      return <path d="M12 6h5v7h62l12 3-12 3H17v7h-5z" fill="#a9b4c6" />;
    case "foil":
      return <path d="M10 8l12-3 10 4 14-5 12 5 14-4 18 5-4 8 4 9-16-1-12 4-14-4-12 4-12-5-14 2 4-9z" fill="#dfe6f0" stroke="#9fb0c8" />;
    default:
      return (
        <>
          <circle cx="50" cy="16" r="14" fill="#f5e6c8" />
          {[45, 55].flatMap((x) => [11, 21].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill="#6d5a3a" />))}
        </>
      );
  }
}

export function ItemIcon({ item }: { item: TrayItem }) {
  switch (item.icon) {
    case "resistor":
      return <Resistor ohms={item.ohms ?? 1000} />;
    case "wire":
      return <path d="M4 22q22-20 46-6t46-6" fill="none" stroke="#c6783b" strokeWidth="6" strokeLinecap="round" />;
    case "turn":
      return <path d="M34 22a16 12 0 1 1 28 1M62 23l-7-3m7 3l3-8" fill="none" stroke="#8fd4e6" strokeWidth="4" strokeLinecap="round" />;
    case "battery":
      return (
        <>
          <rect x="24" y="4" width="48" height="24" rx="4" fill="#3d5075" />
          <path d="M58 4h10q4 0 4 4v16q0 4-4 4H58z" fill="#f93" />
          <rect x="72" y="11" width="5" height="10" fill="#c6d3e8" />
        </>
      );
    default:
      return <Thing id={item.id} />;
  }
}

function WireView({ w, r, full }: { w: Wire; r: Reading; full: number }) {
  const d = `M${w.pts.map((p) => p.join(" ")).join("L")}`;
  const ma = r.ma(w.via);
  const flow = Math.min(Math.abs(ma) / full, 2.5);
  return (
    <g>
      <path d={d} fill="none" stroke="#c6783b" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {flow > 0.02 && (
        <path d={d} className={ma > 0 ? "flow" : "flow back"} fill="none" stroke="#ffe08a" strokeWidth="10" strokeLinecap="round" strokeDasharray="0.1 29.9" style={{ animationDuration: `${(0.55 / flow).toFixed(2)}s` }} />
      )}
    </g>
  );
}

function PartView({ p, m, s, r, live, onPick, onFlip }: { p: Part; m: Mission; s: BenchState; r: Reading; live: boolean; onPick: (id: string) => void; onFlip: () => void }) {
  const fitted = m.tray.find((t) => t.id === s.fitted[p.id]);
  const glow = s.burnt ? 0 : Math.min(1, Math.abs(r.ma(p.id)) / (p.full ?? 100));
  const at = `translate(${p.x} ${p.y})`;
  switch (p.kind) {
    case "battery":
      return (
        <g transform={at}>
          <rect x="-32" y="-50" width="64" height="100" rx="8" fill="#2f3f5c" />
          <path d="M-32-42q0-8 8-8h48q8 0 8 8v22h-64z" fill="#f93" />
          <rect x="-12" y="-60" width="24" height="10" rx="2" fill="#c6d3e8" />
          <text y="20" textAnchor="middle" fontSize="23" fontWeight="600" fill="#fff">
            {fitted?.volts ?? p.volts} V
          </text>
          <text x="42" y="-38" fontSize="22" fill="#eef3fb">+</text>
        </g>
      );
    case "cell": {
      const back = s.flipped.includes(p.id);
      return (
        <g transform={at} className={live ? "tap" : undefined} onClick={live && p.pick ? () => onPick(p.pick as string) : undefined}>
          <rect x="-58" y="-26" width="116" height="52" fill="transparent" />
          <g transform={back ? "scale(-1 1)" : undefined}>
            <rect x="-46" y="-21" width="98" height="42" rx="6" fill="#3d5075" />
            <path d="M-46-15q0-6 6-6h20v42h-20q-6 0-6-6z" fill="#f93" />
            <rect x="-56" y="-8" width="10" height="16" rx="2" fill="#c6d3e8" />
          </g>
          <text x={back ? 32 : -32} y="8" textAnchor="middle" fontSize="24" fontWeight="600" fill="#0b1c38">+</text>
          <text x={back ? -14 : 14} y="6" textAnchor="middle" fontSize="16" fontWeight="600" fill="#fff">1.5 V</text>
          <text className="t" y="-31" textAnchor="middle" fontSize="17" fill="#b4c4de">Cell {p.text}</text>
        </g>
      );
    }
    case "switch":
      return (
        <g transform={at} className={live ? "tap" : undefined} onClick={live ? onFlip : undefined}>
          <rect x="-46" y="-38" width="92" height="76" fill="transparent" />
          <path d={`M-30 0L${s.on ? "30 0" : "20-32"}`} stroke="#eef3fb" strokeWidth="7" strokeLinecap="round" />
          <circle cx="-30" r="7" fill="#8fd4e6" />
          <circle cx="30" r="7" fill="#8fd4e6" />
          <text className="t" y="33" textAnchor="middle" fontSize="17" fill="#b4c4de">{s.on ? "On" : "Off"}</text>
        </g>
      );
    case "slot":
      return (
        <g transform={at}>
          <rect data-slot x="-78" y="-34" width="156" height="68" rx="10" fill="#10264a" stroke={fitted ? "#46629a" : "#ff9933"} strokeWidth="2.5" strokeDasharray={live ? "8 6" : undefined} />
          <path d="M-78 0h28M50 0h28" stroke="#c6783b" strokeWidth="6" />
          {fitted && (
            <g transform="translate(-50 -16)">
              <ItemIcon item={fitted} />
            </g>
          )}
          <text className="t" y="59" textAnchor="middle" fontSize="19" fontWeight="600" fill="#eef3fb">{fitted?.label ?? "Empty"}</text>
        </g>
      );
    case "lamp":
      return (
        <g transform={at}>
          <circle r="56" fill="#ffd36b" opacity={glow * 0.28} />
          <path d="M-13 22h26v18h-26z" fill="#8b9ab3" />
          <circle cy="-6" r="32" fill="#1a3159" stroke="#8b9ab3" strokeWidth="3" />
          <circle cy="-6" r="30" fill="#ffd36b" opacity={glow} />
          <path d={s.burnt ? "M-10 20v-20l6 8M10 20v-18l-4-6" : "M-10 20v-20q5-12 10 0t10 0v20"} fill="none" stroke={s.burnt ? "#ff9b95" : glow > 0.3 ? "#b3541e" : "#c6d3e8"} strokeWidth="3" />
          <text className="t" x="-44" y="4" textAnchor="end" fontSize="17" fill="#b4c4de">{s.burnt ? "Burnt out" : p.text}</text>
        </g>
      );
    case "bell":
      return (
        <g transform={at}>
          <path d="M-32 20q8-8 8-28 0-24 24-24t24 24q0 20 8 28z" fill={glow > 0.5 ? "#ffd36b" : "#a98a3e"} />
          <circle cy="27" r="7" fill={glow > 0.5 ? "#ffd36b" : "#a98a3e"} />
          <path d="M0-41v9M0 34v7" stroke="#c6783b" strokeWidth="6" />
          {glow > 0.5 && <path d="M-44-22q-12 14 0 30M44-22q12 14 0 30M-56-30q-18 22 0 46M56-30q18 22 0 46" fill="none" stroke="#ffd36b" strokeWidth="3" strokeLinecap="round" />}
        </g>
      );
    case "sign":
      return (
        <g transform={at}>
          <rect x="-72" y="-41" width="144" height="82" rx="10" fill={p.color} opacity={glow * 0.35} />
          <rect x="-60" y="-31" width="120" height="62" rx="8" fill="#0a1428" stroke="#46587a" strokeWidth="2" />
          <text y="8" textAnchor="middle" fontSize="22" fontWeight="600" fill={p.color} opacity={0.25 + glow * 0.75}>{p.text}</text>
          {s.burnt && <path d="M-30-23l14 20-10 6 18 24M-6-39q-12-14 0-26" stroke="#ff9b95" strokeWidth="3" fill="none" />}
          <text className="t" x="-82" y="7" textAnchor="end" fontSize="17" fill="#b4c4de">{s.burnt ? "Burnt out" : `Uses ${p.vf} V`}</text>
        </g>
      );
  }
}

export function Bench({ m, s, r, live, onPick, onFlip, onProbe }: { m: Mission; s: BenchState; r: Reading; live: boolean; onPick: (id: string) => void; onFlip: () => void; onProbe: (id: string) => void }) {
  const full = m.circuit.parts.find((p) => p.id === "load")?.full ?? 100;
  return (
    <svg className="circuit" viewBox="24 6 620 256" role="img" aria-label={`Circuit: ${m.circuit.parts.map((p) => (p.kind === "slot" ? "a gap for a part" : p.kind)).join(", ")}, joined in one loop. The switch is ${s.on ? "on" : "off"}.`}>
      {m.circuit.wires.map((w) => (
        <WireView key={w.id} w={w} r={r} full={full} />
      ))}
      {m.circuit.parts.map((p) => (
        <PartView key={p.id} p={p} m={m} s={s} r={r} live={live} onPick={onPick} onFlip={onFlip} />
      ))}
      {m.circuit.wires.filter((w) => w.a).map((w) => {
        // Number each replaceable wire near its middle, clear of the parts
        const [x, y] = w.id === "w1" ? [110, 34] : w.id === "w2" ? [w.pts[1][0] > 300 ? 400 : 226, 34] : [w.pts.length > 3 ? 320 : 600, 255];
        return (
          <text key={w.id} className="t" x={x} y={y} textAnchor="middle" fontSize="17" fill="#e7a673">
            {`Wire ${w.id[1]}`}
          </text>
        );
      })}
      {m.probes.map(
        (p) =>
          p.at && (
            <g key={p.id} className="tap" transform={`translate(${p.at[0]} ${p.at[1]})`} onClick={() => onProbe(p.id)}>
              <circle r="22" fill="transparent" />
              <circle r="13" fill={s.probe === p.id ? "#8fd4e6" : "#eef3fb"} />
              <text y="6" textAnchor="middle" fontSize="17" fontWeight="600" fill="#0b1c38">{p.id}</text>
            </g>
          ),
      )}
    </svg>
  );
}
