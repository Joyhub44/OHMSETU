import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Activity, Calculator, Clapperboard } from "lucide-react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line/60 bg-circuit">
      <div className="glow-blob -left-24 -top-24 h-72 w-72 bg-cyan-ohm" aria-hidden />
      <div className="glow-blob right-0 top-0 h-64 w-80 bg-violet-ohm" aria-hidden />
      <div className="glow-blob bottom-[-6rem] left-1/3 h-56 w-72 bg-pink-ohm" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/20 via-navy-950/60 to-navy-950" aria-hidden />
      <Container className="relative py-12 sm:py-16">
        <p className="inline-flex items-center gap-2 rounded-full border border-cyan-ohm/30 bg-cyan-ohm/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-ohm">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-ohm to-violet-ohm" aria-hidden />
          {eyebrow}
        </p>
        <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-heading sm:text-5xl">
          {title}
        </h1>
        {description && <p className="mt-4 max-w-2xl text-base text-muted sm:text-lg">{description}</p>}
        {children && <div className="mt-6">{children}</div>}
      </Container>
    </section>
  );
}

export function Badge({ children, tone = "cyan" }: { children: ReactNode; tone?: "cyan" | "emerald" | "warn" | "muted" | "danger" | "violet" | "pink" | "sky" }) {
  const tones = {
    violet: "border-violet-ohm/30 bg-violet-ohm/10 text-violet-ohm",
    pink: "border-pink-ohm/30 bg-pink-ohm/10 text-pink-ohm",
    sky: "border-sky-ohm/30 bg-sky-ohm/10 text-sky-ohm",
    cyan: "border-cyan-ohm/30 bg-cyan-ohm/10 text-cyan-ohm",
    emerald: "border-emerald-ohm/30 bg-emerald-ohm/10 text-emerald-ohm",
    warn: "border-warn/30 bg-warn/10 text-warn",
    danger: "border-danger/30 bg-danger/10 text-danger",
    muted: "border-line bg-navy-800/60 text-muted",
  } as const;
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/**
 * Every interactive result in OHMSETU declares how it was produced, so learners
 * can always tell a real simulation from a formula or an illustration.
 */
export function ModeBadge({ mode }: { mode: "simulated" | "calculated" | "illustrative" }) {
  const cfg = {
    simulated: { icon: Activity, label: "Simulated · MNA circuit solver", cls: "border-emerald-ohm/40 bg-emerald-ohm/10 text-emerald-ohm" },
    calculated: { icon: Calculator, label: "Calculated · analytical formula", cls: "border-cyan-ohm/40 bg-cyan-ohm/10 text-cyan-ohm" },
    illustrative: { icon: Clapperboard, label: "Illustrative animation", cls: "border-warn/40 bg-warn/10 text-warn" },
  }[mode];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${cfg.cls}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {cfg.label}
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}) {
  const v = {
    primary: "btn-gradient",
    secondary: "border border-line bg-navy-900 text-ink hover:border-cyan-ohm/50",
    ghost: "text-cyan-ohm hover:text-cyan-bright",
  }[variant];
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${v} ${className}`}>
      {children}
    </Link>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled,
  type = "button",
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
}) {
  const v = {
    primary: "btn-gradient",
    secondary: "border border-line bg-navy-900 text-ink hover:border-cyan-ohm/50",
    danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
    ghost: "text-muted hover:text-ink",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${v} ${className}`}
    >
      {children}
    </button>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  id,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  id: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={id} className="text-muted">
          {label}
        </label>
        <span className="font-mono text-ink">{format(value)}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full" />
    </div>
  );
}

export function Readout({ label, value, tone = "ink" }: { label: string; value: string; tone?: "ink" | "cyan" | "emerald" | "warn" | "danger" }) {
  const tones = { ink: "text-ink", cyan: "text-cyan-ohm", emerald: "text-emerald-ohm", warn: "text-warn", danger: "text-danger" };
  return (
    <div className="rounded-xl border border-line bg-navy-950/60 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wider text-muted">{label}</p>
      <p className={`font-mono text-lg ${tones[tone]}`}>{value}</p>
    </div>
  );
}

const EYEBROW_TONES = {
  cyan: "text-cyan-ohm",
  emerald: "text-emerald-ohm",
  violet: "text-violet-ohm",
  pink: "text-pink-ohm",
  amber: "text-amber-ohm",
  sky: "text-sky-ohm",
} as const;

export type AccentTone = keyof typeof EYEBROW_TONES;

/** Inline style that sets the --chip accent used by .icon-chip and tinted card hovers. */
export function chip(tone: AccentTone): CSSProperties {
  return { ["--chip" as string]: `var(--color-${tone}-ohm)` } as CSSProperties;
}

export function SectionTitle({ eyebrow, title, description, tone = "cyan" }: { eyebrow?: string; title: string; description?: string; tone?: AccentTone }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && (
        <p className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] ${EYEBROW_TONES[tone]}`}>
          <span className="h-0.5 w-6 rounded-full bg-current" aria-hidden />
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-heading sm:text-4xl">{title}</h2>
      {description && <p className="mt-3 text-muted">{description}</p>}
    </div>
  );
}
