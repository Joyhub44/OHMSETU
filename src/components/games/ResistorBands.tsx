import { colorByName } from "@/lib/resistor";

/** Flat resistor drawing with real IEC 60062 band colours. The last band is spaced apart (tolerance). */
export function ResistorBands({ bands, className = "" }: { bands: string[]; className?: string }) {
  const n = bands.length;
  const xs = bands.map((_, i) => (i === n - 1 ? 222 : 92 + i * 30));
  return (
    <svg viewBox="0 0 320 90" className={className} role="img" aria-label={`Resistor with bands ${bands.join(", ")}`}>
      <line x1="0" y1="45" x2="320" y2="45" stroke="#9aa7b8" strokeWidth="5" strokeLinecap="round" />
      <rect x="60" y="18" width="200" height="54" rx="24" fill="#d9c08f" stroke="#a88c5c" strokeWidth="2" />
      {bands.map((b, i) => (
        <rect key={i} x={xs[i]} y="18" width="16" height="54" fill={colorByName(b).hex} stroke="#0003" />
      ))}
      <rect x="66" y="24" width="188" height="10" rx="5" fill="#ffffff22" />
    </svg>
  );
}
