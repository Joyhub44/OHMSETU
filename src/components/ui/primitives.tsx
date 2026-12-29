import Link from "next/link";
import type { ReactNode } from "react";
import { Activity, Calculator, Clapperboard } from "lucide-react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full px-4 sm:px-6 ${className.includes("max-w-") ? "" : "max-w-7xl"} ${className}`}>{children}</div>;
}

/** Compact page opening, so the useful part of the page is visible without scrolling. */
export function PageHeader({ title, description, children, aside }: { title: ReactNode; description?: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-line bg-navy-850">
      <Container className={`py-10 sm:py-14 ${aside ? "grid items-center gap-8 lg:grid-cols-[1fr_auto]" : ""}`}>
        <div className="min-w-0">
          <h1 className="font-display max-w-3xl text-4xl font-semibold leading-[1.08] text-heading sm:text-5xl">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">{description}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
        {aside}
      </Container>
    </section>
  );
}

export function Badge({ children, tone = "cyan" }: { children: ReactNode; tone?: "cyan" | "emerald" | "warn" | "muted" | "danger" }) {
  const tones = {
    cyan: "bg-cyan-ohm/10 text-cyan-ohm",
    emerald: "bg-emerald-ohm/10 text-emerald-ohm",
    warn: "bg-warn/10 text-warn",
    danger: "bg-danger/10 text-danger",
    muted: "bg-navy-800 text-ink",
  } as const;
  return <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/**
 * Every interactive result in OHMSETU declares how it was produced, so learners
 * can always tell a real simulation from a formula or an illustration.
 */
export function ModeBadge({ mode }: { mode: "simulated" | "calculated" | "illustrative" }) {
  const cfg = {
    simulated: { icon: Activity, label: "Simulated", title: "Solved live by the OHMSETU circuit solver (modified nodal analysis)", cls: "border-emerald-ohm/40 bg-emerald-ohm/10 text-emerald-ohm" },
    calculated: { icon: Calculator, label: "Calculated", title: "Worked out with the formula for an ideal circuit", cls: "border-cyan-ohm/40 bg-cyan-ohm/10 text-cyan-ohm" },
    illustrative: { icon: Clapperboard, label: "Illustration", title: "Shows the idea. The movement is not a measurement.", cls: "border-warn/40 bg-warn/10 text-warn" },
  }[mode];
  const Icon = cfg.icon;
  return (
    <span title={cfg.title} className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-medium ${cfg.cls}`}>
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
    primary: "btn-primary px-5",
    secondary: "border border-line bg-navy-900 px-5 text-ink hover:border-cyan-ohm",
    ghost: "text-cyan-ohm hover:underline",
  }[variant];
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded-xl min-h-11 text-[0.95rem] font-semibold transition-colors ${v} ${className}`}>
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
    primary: "btn-primary",
    secondary: "border border-line bg-navy-900 text-ink hover:border-cyan-ohm",
    danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
    ghost: "text-muted hover:text-ink",
  }[variant];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 min-h-10 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${v} ${className}`}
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
      <p className="text-xs text-muted">{label}</p>
      <p className={`font-mono text-lg ${tones[tone]}`}>{value}</p>
    </div>
  );
}

/** Section heading with an optional link to the full page on the right. */
export function SectionTitle({ title, description, href, linkLabel }: { title: string; description?: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        <h2 className="font-display text-3xl font-semibold leading-tight text-heading sm:text-4xl">{title}</h2>
        {description && <p className="mt-2 text-muted">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="link">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
