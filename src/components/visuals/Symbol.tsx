import type { SymbolKey } from "@/data/types";

/** IEC/ANSI-style schematic symbols drawn in a 120×60 box. */
export function SchematicSymbol({ kind, className = "", title }: { kind: SymbolKey; className?: string; title?: string }) {
  const s = { stroke: "currentColor", strokeWidth: 2.5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const body = (() => {
    switch (kind) {
      case "resistor":
        return (
          <>
            <path d="M5 30 H30 L35 20 L45 40 L55 20 L65 40 L75 20 L85 40 L90 30 H115" {...s} />
          </>
        );
      case "potentiometer":
        return (
          <>
            <path d="M5 34 H30 L35 24 L45 44 L55 24 L65 44 L75 24 L85 44 L90 34 H115" {...s} />
            <path d="M60 4 V18 M54 12 L60 19 L66 12" {...s} />
          </>
        );
      case "ldr":
        return (
          <>
            <rect x="35" y="22" width="50" height="16" rx="2" {...s} />
            <path d="M5 30 H35 M85 30 H115" {...s} />
            <path d="M42 4 L54 16 M50 4 L62 16 M54 16 L48 15 M54 16 L53 10 M62 16 L56 15 M62 16 L61 10" {...s} strokeWidth={2} />
          </>
        );
      case "capacitor":
        return <path d="M5 30 H54 M54 14 V46 M66 14 V46 M66 30 H115" {...s} />;
      case "capacitor-polarized":
        return (
          <>
            <path d="M5 30 H54 M54 14 V46 M66 30 H115" {...s} />
            <path d="M72 14 Q64 30 72 46" {...s} />
            <path d="M42 14 H50 M46 10 V18" {...s} strokeWidth={2} />
          </>
        );
      case "inductor":
        return <path d="M5 30 H25 C25 14 45 14 45 30 C45 14 65 14 65 30 C65 14 85 14 85 30 C85 14 105 14 95 30 M95 30 H115" {...s} />;
      case "diode":
      case "zener":
      case "led":
        return (
          <>
            <path d="M5 30 H45 M75 30 H115" {...s} />
            <path d="M45 14 L75 30 L45 46 Z" {...s} />
            {kind === "zener" ? <path d="M69 12 L75 14 V46 L81 48" {...s} /> : <path d="M75 14 V46" {...s} />}
            {kind === "led" && <path d="M68 10 L80 0 M76 0 L80 0 L79 4 M78 14 L90 4 M86 4 L90 4 L89 8" {...s} strokeWidth={2} />}
          </>
        );
      case "npn":
        return (
          <>
            <circle cx="62" cy="30" r="24" {...s} strokeWidth={2} />
            <path d="M5 30 H50 M50 16 V44 M50 22 L72 8 V0 M50 38 L72 52 V60" {...s} />
            <path d="M63 47 L72 52 L66 43" {...s} />
          </>
        );
      case "nmos":
        return (
          <>
            <path d="M5 44 H40 M40 16 V44 M48 14 V22 M48 26 V34 M48 38 V46 M48 18 H72 V0 M48 42 H72 V60 M48 30 H72 V42" {...s} />
            <path d="M56 30 L48 30 M52 26 L48 30 L52 34" {...s} />
          </>
        );
      case "opamp":
        return (
          <>
            <path d="M30 6 L30 54 L90 30 Z" {...s} />
            <path d="M5 18 H30 M5 42 H30 M90 30 H115" {...s} />
            <path d="M36 18 H44 M36 42 H44 M40 38 V46" {...s} strokeWidth={2} />
          </>
        );
      case "nand":
        return (
          <>
            <path d="M30 8 H60 A22 22 0 0 1 60 52 H30 Z" {...s} />
            <circle cx="87" cy="30" r="4" {...s} />
            <path d="M5 20 H30 M5 40 H30 M91 30 H115" {...s} />
          </>
        );
      case "regulator":
        return (
          <>
            <rect x="35" y="10" width="50" height="32" rx="3" {...s} />
            <path d="M5 26 H35 M85 26 H115 M60 42 V58" {...s} />
            <text x="60" y="31" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="monospace">REG</text>
          </>
        );
      case "ic":
      case "mcu":
      case "sensor":
        return (
          <>
            <rect x="30" y="8" width="60" height="44" rx="4" {...s} />
            {[16, 30, 44].map((y) => (
              <path key={y} d={`M14 ${y} H30 M90 ${y} H106`} {...s} strokeWidth={2} />
            ))}
            <text x="60" y="34" textAnchor="middle" fontSize="11" fill="currentColor" fontFamily="monospace">
              {kind === "mcu" ? "MCU" : kind === "sensor" ? "SENS" : "IC"}
            </text>
          </>
        );
      case "switch":
        return (
          <>
            <path d="M5 40 H40 M80 40 H115 M44 40 L78 26" {...s} />
            <circle cx="42" cy="40" r="3" fill="currentColor" />
            <circle cx="80" cy="40" r="3" fill="currentColor" />
            <path d="M60 33 V12 M50 12 H70" {...s} strokeWidth={2} />
          </>
        );
      case "relay":
        return (
          <>
            <rect x="10" y="18" width="34" height="24" {...s} />
            <path d="M16 18 L38 42" {...s} strokeWidth={2} />
            <path d="M27 4 V18 M27 42 V56 M66 44 H80 L104 30 M104 44 H115 M66 44 V56" {...s} />
            <path d="M48 30 H62" {...s} strokeDasharray="3 3" strokeWidth={2} />
            <circle cx="80" cy="44" r="2.5" fill="currentColor" />
            <circle cx="104" cy="44" r="2.5" fill="currentColor" />
          </>
        );
    }
  })();
  return (
    <svg viewBox="0 0 120 60" className={className} role="img" aria-label={title ?? `${kind} schematic symbol`}>
      {body}
    </svg>
  );
}
