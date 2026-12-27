import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge, chip, type AccentTone } from "@/components/ui/primitives";
import { UPDATE_CATEGORIES, UPDATE_STATUS, formatUpdateDate, type HardwareUpdate, type UpdateCategory, type UpdateStatus } from "@/data/updates";

const CATEGORY_TONE: Record<UpdateCategory, AccentTone> = { board: "sky", mcu: "violet", sensor: "emerald" };
const STATUS_TONE: Record<UpdateStatus, "emerald" | "warn" | "cyan" | "muted"> = { available: "emerald", preorder: "warn", samples: "cyan", announced: "muted" };

export function UpdateCard({ update: u, compact = false }: { update: HardwareUpdate; compact?: boolean }) {
  const Heading = compact ? "h3" : "h2";
  return (
    <li
      id={compact ? undefined : u.id}
      data-update={u.id}
      className="card accent-top flex scroll-mt-24 flex-col p-5 target:border-cyan-ohm"
      style={{ ...chip(CATEGORY_TONE[u.category]), ["--accent" as string]: "var(--chip)" }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="icon-chip rounded-full px-2.5 py-0.5 text-xs font-medium">{UPDATE_CATEGORIES[u.category]}</span>
        <Badge tone={STATUS_TONE[u.status]}>{UPDATE_STATUS[u.status].label}</Badge>
        {u.madeInIndia && <Badge tone="warn">Designed in India</Badge>}
      </div>
      <Heading className="mt-3 font-[family-name:var(--font-display)] text-lg font-semibold text-heading">
        {compact ? (
          <Link href={`/updates#${u.id}`} className="hover:text-cyan-ohm">
            {u.title}
          </Link>
        ) : (
          u.title
        )}
      </Heading>
      <p className="mt-1 text-xs text-muted">
        {u.maker} · {u.dateKind === "announced" ? "Announced" : "Reported"} <time dateTime={u.date}>{formatUpdateDate(u.date)}</time>
      </p>
      <p className="mt-3 text-sm text-ink">{u.summary}</p>
      {!compact && (
        <>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
            {u.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            <strong className="font-semibold text-heading">For learners:</strong> {u.why}
          </p>
        </>
      )}
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-4 text-sm">
        {(compact ? u.sources.slice(0, 1) : u.sources).map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-cyan-ohm hover:underline">
            {compact ? `Source: ${s.label}` : s.label}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ))}
        {!compact && u.related && (
          <Link href={`/components/${u.related.slug}`} className="text-muted underline-offset-2 hover:text-ink hover:underline">
            {u.related.label}
          </Link>
        )}
      </div>
    </li>
  );
}
