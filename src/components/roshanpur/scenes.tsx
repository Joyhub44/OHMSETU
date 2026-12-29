import type { ReactNode } from "react";
import type { DistrictId } from "@/lib/roshanpur/missions";

/* Every picture is drawn on a 1010-wide street whose ground line is y = 345. */

const GROUND = 345;

function Night({ children, moon = 367 }: { children: ReactNode; moon?: number }) {
  const roofs = (y: number, k: number) =>
    `M-300 370V${y}` + Array.from({ length: 22 }, (_, i) => `h${30 + ((i * k) % 37)}v${i % 2 ? -(12 + ((i * k) % 31)) : 12 + (((i + 21) * k) % 31)}`).join("") + "H1400V370z";
  return (
    <>
      <defs>
        <linearGradient id="rosh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1c38" />
          <stop offset="1" stopColor="#36538a" />
        </linearGradient>
        <radialGradient id="rosh-halo">
          <stop offset="0" stopColor="#ffd36b" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-600" y="-400" width="2300" height="780" fill="url(#rosh-sky)" />
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={((i * 197) % 1700) - 340} cy={((i * 61) % 250) - 110} r={i % 4 ? 1 : 1.8} fill="#dfe9fb" opacity={i % 3 ? 0.5 : 0.9} />
      ))}
      <circle cx={moon} cy="112" r="17" fill="#f4ead0" />
      <path d={roofs(190, 7)} fill="#29457a" />
      <path d={roofs(225, 11)} fill="#1c3460" />
      <rect x="-600" y="318" width="2300" height="80" fill="#152c52" />
      <rect x="-600" y={GROUND} width="2300" height="60" fill="#0f2242" />
      {children}
    </>
  );
}

const Halo = ({ x, y, r, on }: { x: number; y: number; r: number; on: number }) => <circle cx={x} cy={y} r={r} fill="url(#rosh-halo)" opacity={on} />;

const window_ = (on: number) => (on > 0.02 ? `rgb(255 ${198 - (1 - on) * 60} 107 / ${0.25 + on * 0.75})` : "#14223d");

/** One townsperson, 60 units tall, standing on the ground line. */
function Person({ x, top, shade, skin, hair, small }: { x: number; top: string; shade: string; skin: string; hair: "cap" | "long" | "short" | "bun" | "white"; small?: boolean }) {
  const dark = "#241713";
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${small ? 0.78 : 1})`}>
      {hair === "long" && <path d="M-15-45q-3-30 15-30t15 30z" fill={dark} />}
      <path d="M-17 0q-2-46 17-46T17 0z" fill={top} />
      <path d="M3-46Q17-44 17 0H5z" fill={shade} />
      <circle cy="-58" r="13" fill={skin} />
      {hair === "cap" && <path d="M-13-63q2-14 13-14t13 14z" fill="#f5f1e6" />}
      {hair === "long" && <path d="M-12-59q4-12 12-12t12 12q-6-5-12-5t-12 5z" fill={dark} />}
      {hair === "short" && <path d="M-13-57q-3-16 13-16t13 16q-4-9-13-9t-13 9z" fill={dark} />}
      {(hair === "white" || hair === "bun") && <path d="M-13-57q-3-16 13-16t13 16q-4-9-13-9t-13 9z" fill="#eceff4" />}
      {hair === "bun" && <circle cy="-76" r="6" fill="#eceff4" />}
      {hair === "white" && (
        <g fill="none" stroke="#f2c14e" strokeWidth="1.6">
          <circle cx="-5" cy="-57" r="4" />
          <circle cx="5" cy="-57" r="4" />
        </g>
      )}
    </g>
  );
}

/** lit = brightness 0 to 1 for each mission in the district, in order */
function HomeStreet({ lit }: { lit: number[] }) {
  const [bell, torch, lamp, gate, stairs] = lit;
  return (
    <Night moon={352}>
      {/* Meera's house */}
      <path d="M40 200h170v145H40z" fill="#a8574a" />
      <path d="M178 200h32v145h-32z" fill="#7d3c33" />
      <path d="M22 204l103-64 103 64z" fill="#5f2d2a" />
      <path d="M102 256h50v89h-50z" fill="#3d1d1c" />
      <rect x="58" y="226" width="32" height="34" fill={window_(bell)} />
      <Halo x={168} y={272} r={34} on={bell} />
      <circle cx="166" cy="272" r="6" fill={bell > 0.5 ? "#ffd36b" : "#c9b48a"} />
      {bell > 0.5 && <path d="M176 262q8 10 0 20M184 256q13 16 0 32" stroke="#ffd36b" strokeWidth="3" fill="none" strokeLinecap="round" />}
      <Person x={76} top="#d9688f" shade="#a23f66" skin="#b9774a" hair="long" />
      {/* Kabir and the torch */}
      {torch > 0.02 && <path d="M306 305L452 262v84z" fill="#ffe6a3" opacity={torch * 0.55} />}
      <Person x={272} top="#3fa38c" shade="#28705f" skin="#a8693f" hair="short" small />
      <path d="M282 300h16l10-5v19l-10-5h-16z" fill="#c6d3e8" />
      {/* Street lamp and the postman */}
      <path d="M476 345V176q0-18 18-18h20" stroke="#0a1428" strokeWidth="7" fill="none" />
      <path d="M500 156h36l-7 16h-22z" fill="#0a1428" />
      {lamp > 0.02 && <path d="M507 172h22l52 173H456z" fill="#ffd36b" opacity={lamp * 0.3} />}
      <Halo x={518} y={176} r={46} on={lamp} />
      <Person x={540} top="#b98a4a" shade="#86612f" skin="#9a603a" hair="cap" />
      <path d="M524 312h22v18h-22z" fill="#6b4524" />
      {/* Nani's gate */}
      <path d="M600 262h20v83h-20zM706 262h20v83h-20z" fill="#7d8aa6" />
      <path d="M620 345v-58q42-26 86 0v58" fill="none" stroke="#0a1428" strokeWidth="4" />
      <path d="M634 345v-64M650 345v-70M667 345v-72M684 345v-68" stroke="#0a1428" strokeWidth="3" />
      <Halo x={610} y={248} r={44} on={gate} />
      <circle cx="610" cy="250" r="10" fill={window_(gate)} stroke="#c6d3e8" strokeWidth="2" />
      <Person x={752} top="#e9e2d0" shade="#b9b09a" skin="#9a603a" hair="bun" />
      {/* Apartment block with the staircase */}
      <path d="M800 118h180v227H800z" fill="#41648f" />
      <path d="M948 118h32v227h-32z" fill="#2c4a70" />
      <path d="M792 108h196v12H792z" fill="#2c4a70" />
      <path d="M864 136h40v209h-40z" fill={window_(stairs)} />
      <path d="M864 180l40-22M864 224l40-22M864 268l40-22M864 312l40-22" stroke="#22395c" strokeWidth="5" />
      {[136, 190, 244].flatMap((y) => [818, 916].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="24" height="30" fill={window_(stairs * 0.8)} />))}
    </Night>
  );
}

const SHOPS = [
  { x: 110, h: 170, wall: "#7a3b2e", dark: "#54261f", sign: "CHAI", col: "#ffb84d", cloth: "#d9542b" },
  { x: 385, h: 196, wall: "#2d5f73", dark: "#1d4354", sign: "BOOKS", col: "#7fe3f5", cloth: "#1f8a8a" },
  { x: 660, h: 180, wall: "#6d4a7a", dark: "#4a3056", sign: "CLOCKS", col: "#ff9ec4", cloth: "#b0315f" },
];
const W = 240;

const BOOKS = ["#e06c4f", "#f2c14e", "#8fd4e6", "#f5e6c8", "#d9688f"];

function Goods({ i }: { i: number }) {
  if (i === 0)
    return (
      <>
        <path d="M0 276h58v34H0z" fill="#9b6a3c" />
        <path d="M8 276q0-24 21-24t21 24z" fill="#c8ced8" />
        <path d="M47 262q14 0 12-12" stroke="#c8ced8" strokeWidth="5" fill="none" />
        <path d="M66 292h12l-2 18h-8zM82 292h12l-2 18h-8z" fill="#e6a35a" />
      </>
    );
  if (i === 1)
    return (
      <>
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <path d={`M0 ${258 + r * 20}h96`} stroke="#14303d" strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
              const gap = (k * 7 + r * 3) % 5;
              return <rect key={k} x={3 + k * 11.5} y={242 + r * 20 + gap} width="8" height={16 - gap} fill={BOOKS[(k + r) % 5]} />;
            })}
          </g>
        ))}
      </>
    );
  return (
    <>
      {[[18, 262, 16], [58, 256, 20], [88, 286, 12], [30, 296, 12]].map(([x, y, r]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={r} fill="#f5e6c8" stroke="#c9a227" strokeWidth="4" />
          <path d={`M${x} ${y - r * 0.6}V${y}l${r * 0.4} ${r * 0.3}`} stroke="#2b1c33" strokeWidth="2" fill="none" />
        </g>
      ))}
    </>
  );
}

function MarketLane({ lit }: { lit: number[] }) {
  return (
    <Night>
      {SHOPS.map((s, i) => {
        const g = lit[i] ?? 0;
        const y = 318 - s.h;
        const top = (W - 16) / 8;
        const low = (W + 12) / 8;
        return (
          <g key={s.sign} transform={`translate(${s.x} 0)`}>
            <path d={`M0 ${y}h${W}v${s.h}H0z`} fill={s.wall} />
            <path d={`M${W - 34} ${y}h34v${s.h}h-34z`} fill={s.dark} />
            <path d={`M-8 ${y - 10}h${W + 16}v12H-8z`} fill={s.dark} />
            <path d={`M18 232h${W - 36}v82H18z`} fill={s.dark} />
            <path d={`M18 232h${W - 36}v82H18z`} fill="#ffc66b" opacity={g * 0.5} />
            <g transform="translate(34 0)">
              <Goods i={i} />
            </g>
            <path d={`M-6 232l14-24h${W - 16}l14 24z`} fill={s.cloth} />
            {[0, 2, 4, 6].map((k) => (
              <path key={k} d={`M${8 + k * top} 208h${top}L${-6 + (k + 1) * low} 232h-${low}z`} fill="#f5e6c8" />
            ))}
            <ellipse cx={W / 2} cy={(y + 214) / 2} rx={W * 0.62} ry={64} fill="url(#rosh-halo)" opacity={g * 0.8} />
            <rect x="26" y={y + 14} width={W - 52} height={186 - y} rx="6" fill="#0a1428" stroke="#46587a" strokeWidth="2" />
            <text x={W / 2} y={(y + 214) / 2 + 12} textAnchor="middle" className="neon" fontSize={s.sign.length > 5 ? 32 : 36} fill={s.col} opacity={0.18 + g * 0.82}>
              {s.sign}
            </text>
            <path d={`M10 345L30 318h${W - 60}l20 27z`} fill={s.col} opacity={g * 0.28} />
          </g>
        );
      })}
      <Person x={310} top="#e9e2d0" shade="#b9b09a" skin="#a8693f" hair="cap" />
      <Person x={585} top="#e0a02f" shade="#a87318" skin="#b9774a" hair="long" />
      <Person x={860} top="#4e6b8f" shade="#34496a" skin="#9a603a" hair="white" />
    </Night>
  );
}

const FOCUS: Partial<Record<DistrictId, number[]>> = { home: [125, 330, 520, 665, 885], market: [230, 505, 780] };

/** The street above the bench. `focus` crops to one place on narrow screens. */
export function Street({ district, lit, focus, narrow }: { district: DistrictId; lit: number[]; focus: number; narrow: boolean }) {
  const x = narrow ? (FOCUS[district]?.[focus] ?? 505) - 270 : 0;
  return (
    <svg className="street" viewBox={`${x} 92 ${narrow ? 540 : 1010} 270`} preserveAspectRatio="xMidYMax slice" role="img" aria-label={district === "home" ? "Home Street at night" : "Market Lane at night"}>
      {district === "home" ? <HomeStreet lit={lit} /> : <MarketLane lit={lit} />}
    </svg>
  );
}

const PLACES: { id: DistrictId; x: number }[] = [
  { id: "home", x: 110 },
  { id: "market", x: 310 },
  { id: "school", x: 510 },
  { id: "clock", x: 700 },
  { id: "farm", x: 890 },
];

/** The whole town. `light` = share of repairs done in each district. */
export function TownMap({ light, selected, narrow, onSelect }: { light: Record<DistrictId, number>; selected: DistrictId; narrow: boolean; onSelect: (d: DistrictId) => void }) {
  const at = PLACES.find((p) => p.id === selected)?.x ?? 505;
  const x = narrow ? Math.min(Math.max(at - 215, -20), 600) : 0;
  const { home, market, school, clock, farm } = light;
  const hit = (id: DistrictId, w: number, dx: number) => <rect x={dx} y="100" width={w} height="250" fill="transparent" className="tap" onClick={() => onSelect(id)} />;
  return (
    <svg className="street map" viewBox={`${x} 78 ${narrow ? 430 : 1010} 284`} preserveAspectRatio="xMidYMax slice" role="img" aria-label="Roshanpur at night: homes, a market, a school, a clock tower and a farm">
      <Night moon={600}>
        <path d="M-600 322Q100 292 420 318T1010 300T1700 318V350H-600z" fill="#1a3562" />
        {PLACES.map((p) => (
          <ellipse key={p.id} cx={p.x} cy="270" rx="120" ry="105" fill="url(#rosh-halo)" opacity={light[p.id] * 0.75} />
        ))}
        <path d="M30 262h70v83H30z" fill="#a8574a" />
        <path d="M20 266l45-40 45 40z" fill="#5f2d2a" />
        <path d="M108 236h76v109h-76z" fill="#41648f" />
        <path d="M102 228h88v10h-88z" fill="#2c4a70" />
        {[[44, 280], [72, 280], [120, 252], [148, 252], [120, 288], [148, 288]].map(([a, b], i) => (
          <rect key={i} x={a} y={b} width="16" height="20" fill={window_(home > i / 6 ? 1 : 0)} />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${222 + i * 60} 0)`}>
            <path d="M0 270h54v75H0z" fill={SHOPS[i].wall} />
            <path d="M-3 294l6-16h48l6 16z" fill={SHOPS[i].cloth} />
            <rect x="8" y="256" width="38" height="16" rx="3" fill={market > i / 3 ? SHOPS[i].col : "#0a1428"} />
            <path d="M10 302h34v43H10z" fill={window_(market > i / 3 ? 1 : 0)} />
          </g>
        ))}
        <path d="M430 262h160v83H430z" fill="#c08a4e" />
        <path d="M420 262l90-44 90 44z" fill="#7d5528" />
        <circle cx="510" cy="246" r="9" fill="#f5e6c8" />
        <path d="M498 306h24v39h-24z" fill="#4d3317" />
        {[444, 470, 534, 560].map((a, i) => (
          <rect key={a} x={a} y="280" width="16" height="24" fill={window_(school > i / 4 ? 1 : 0)} />
        ))}
        <path d="M672 180h56v165h-56z" fill="#76839f" />
        <path d="M712 180h16v165h-16z" fill="#56627d" />
        <path d="M664 182l36-52 36 52z" fill="#3b4964" />
        <circle cx="700" cy="212" r="20" fill={clock ? "#ffe6a3" : "#1a2f55"} stroke="#c6d3e8" strokeWidth="3" />
        <path d="M700 199v13l9 6" stroke={clock ? "#3b4964" : "#c6d3e8"} strokeWidth="3" fill="none" />
        <path d="M818 280h82v65h-82z" fill="#8f3f35" />
        <path d="M810 282l49-38 49 38z" fill="#5c2722" />
        <path d="M845 304h28v41h-28z" fill={window_(farm ? 1 : 0)} />
        <path d="M940 345V236M940 236l-26-14M940 236l28-10M940 236l2 30" stroke="#c6d3e8" strokeWidth="5" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${908 + i * 15} 345q-6-12-2-20 8 8 2 20z`} fill="#4f9a5b" />
        ))}
        {hit("home", 180, 15)}
        {hit("market", 196, 210)}
        {hit("school", 190, 415)}
        {hit("clock", 110, 645)}
        {hit("farm", 210, 800)}
      </Night>
    </svg>
  );
}
