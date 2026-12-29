import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { UPDATE_CATEGORIES, UPDATE_STATUS, formatUpdateDate, type HardwareUpdate, type UpdateStatus } from "@/data/updates";

const STATUS_TONE: Record<UpdateStatus, "emerald" | "warn" | "cyan" | "muted"> = { available: "emerald", preorder: "warn", samples: "cyan", announced: "muted" };

/** One entry in the hardware updates log: the date hangs on the left, the story reads on the right. */
export function UpdateCard({ update: u }: { update: HardwareUpdate }) {
  return (
    <li id={u.id} data-update={u.id} className="grid gap-x-10 gap-y-4 py-8 target:bg-navy-850 md:grid-cols-[10rem_1fr]">
      <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start">
        <p className="text-sm text-muted">
          <time dateTime={u.date} className="block font-medium text-heading">{formatUpdateDate(u.date)}</time>
          {u.dateKind === "announced" ? "Announced" : "Reported"}
        </p>
        <Badge tone={STATUS_TONE[u.status]}>{UPDATE_STATUS[u.status].label}</Badge>
        {u.madeInIndia && <Badge tone="muted">Designed in India</Badge>}
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold leading-tight text-heading">{u.title}</h2>
        <p className="mt-1 text-sm text-muted">{u.maker}, {UPDATE_CATEGORIES[u.category]}</p>
        <div className="mt-3 grid gap-x-10 gap-y-4 lg:grid-cols-[3fr_2fr]">
          <div>
            <p className="text-ink">{u.summary}</p>
            <p className="mt-3 text-muted">
              <strong className="font-medium text-heading">For learners:</strong> {u.why}
            </p>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
            {u.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {u.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
              {s.label}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
          {u.related && (
            <Link href={`/components/${u.related.slug}`} className="link">
              {u.related.label}
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}
