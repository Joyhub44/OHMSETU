/**
 * OHMSETU mark: an omega (Ω) arch that doubles as a bridge (setu), with a
 * microchip at its keystone and a tricolour waveform running beneath it.
 */
export function LogoMark({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ohm-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5eead4" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      {/* Omega arch */}
      <path
        d="M14 50 H22 V44 C14 40 10 33 10 26 C10 14 20 6 32 6 C44 6 54 14 54 26 C54 33 50 40 42 44 V50 H50"
        fill="none"
        stroke="url(#ohm-g)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Microchip keystone */}
      <rect x="25" y="18" width="14" height="14" rx="2.5" fill="var(--color-navy-900)" stroke="#22d3ee" strokeWidth="2" />
      <rect x="29" y="22" width="6" height="6" rx="1" fill="#22d3ee" />
      {[21, 25, 29].map((y) => (
        <g key={y}>
          <line x1="21" y1={y} x2="25" y2={y} stroke="#22d3ee" strokeWidth="1.5" />
          <line x1="39" y1={y} x2="43" y2={y} stroke="#22d3ee" strokeWidth="1.5" />
        </g>
      ))}
      {/* Tricolour waveform */}
      <path d="M8 58 L18 58 L21 54" fill="none" stroke="#ff9933" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M21 54 L26 61 L32 54 L38 61 L43 54" fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 54 L46 58 L56 58" fill="none" stroke="#138808" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={compact ? 30 : 36} />
      <span className="flex flex-col leading-none">
        <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[0.18em] text-gradient">OHMSETU</span>
        {!compact && <span className="mt-1 text-[9px] tracking-[0.3em] text-muted">LEARN · SIMULATE · BUILD</span>}
      </span>
    </span>
  );
}
