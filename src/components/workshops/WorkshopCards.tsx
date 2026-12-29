import Link from "next/link";
import { ArrowRight, CalendarDays, GraduationCap, MapPin, School } from "lucide-react";
import { WORKSHOPS } from "@/data/workshops";
import { formatUpdateDate } from "@/data/updates";
import { Badge, chip } from "@/components/ui/primitives";
import { EnquiryButton } from "@/components/services/EnquiryButton";

export function WorkshopCards({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="grid gap-5 lg:grid-cols-2">
      {WORKSHOPS.map((w) => {
        const Icon = w.id === "school" ? School : GraduationCap;
        return (
          <li key={w.id} id={compact ? undefined : w.id} className="card accent-top flex scroll-mt-24 flex-col p-6" style={{ ...chip(w.id === "school" ? "amber" : "violet"), ["--accent" as string]: "var(--chip)" }}>
            <div className="flex items-center justify-between gap-2">
              <span className="icon-chip h-11 w-11 rounded-xl" aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <Badge tone="warn">Upcoming</Badge>
            </div>
            <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold text-heading">{w.name}</h3>
            <p className="text-sm font-medium text-[var(--chip)]">{w.audience}</p>
            <p className="mt-2 text-sm text-muted">{w.summary}</p>

            {!compact && (
              <>
                <h4 className="mt-5 text-sm font-semibold text-heading">Planned topics</h4>
                <ul className="mt-2 space-y-1.5 text-sm text-ink">
                  {w.topics.map((t) => (
                    <li key={t} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--chip)]" aria-hidden />
                      {t}
                    </li>
                  ))}
                </ul>
                <h4 className="mt-5 text-sm font-semibold text-heading">Try before you come</h4>
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  {w.tryFirst.map((l) => (
                    <Link key={l.href} href={l.href} className="text-cyan-ohm hover:underline">
                      {l.label}
                    </Link>
                  ))}
                </p>
              </>
            )}

            <div className="mt-5 flex-1">
              {w.sessions.length === 0 ? (
                <p className="flex items-center gap-2 text-sm text-ink">
                  <CalendarDays className="h-4 w-4 text-[var(--chip)]" aria-hidden /> Dates to be announced
                </p>
              ) : (
                <ul className="space-y-2 text-sm text-ink">
                  {w.sessions.map((s) => (
                    <li key={s.date + s.place} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-[var(--chip)]" aria-hidden /> {formatUpdateDate(s.date)}</span>
                      <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[var(--chip)]" aria-hidden /> {s.place}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-5 border-t border-line/60 pt-5">
              {compact ? (
                <Link href={`/workshops#${w.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-[var(--chip)] hover:underline">
                  See what we plan to cover <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              ) : (
                <EnquiryButton topic={w.name} label={w.id === "school" ? "Invite us to your school" : "Invite us to your college"} />
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
