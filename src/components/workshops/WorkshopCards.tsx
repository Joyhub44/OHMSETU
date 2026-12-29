import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { WORKSHOPS } from "@/data/workshops";
import { formatUpdateDate } from "@/data/updates";
import { EnquiryButton } from "@/components/services/EnquiryButton";

export function WorkshopCards() {
  return (
    <ul className="grid gap-12 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-line">
      {WORKSHOPS.map((w) => (
        <li key={w.id} id={w.id} className="flex flex-col lg:first:pr-12 lg:last:pl-12">
          <h2 className="font-display text-3xl font-semibold text-heading sm:text-4xl">{w.name}</h2>
          <p className="mt-1 text-lg text-ink">{w.audience}</p>
          <p className="mt-3 text-muted">{w.summary}</p>

          <h3 className="mt-7 font-medium text-heading">Planned topics</h3>
          <ol className="mt-2 divide-y divide-line border-y border-line">
            {w.topics.map((t) => (
              <li key={t} className="py-3 text-ink">{t}</li>
            ))}
          </ol>

          <h3 className="mt-7 font-medium text-heading">Dates</h3>
          {w.sessions.length === 0 ? (
            <p className="mt-2 flex items-center gap-2 text-ink">
              <CalendarDays className="h-5 w-5 text-cyan-ohm" aria-hidden /> Dates to be announced
            </p>
          ) : (
            <ul className="mt-2 space-y-2 text-ink">
              {w.sessions.map((s) => (
                <li key={s.date + s.place} className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-cyan-ohm" aria-hidden /> {formatUpdateDate(s.date)}</span>
                  <span className="flex items-center gap-2"><MapPin className="h-5 w-5 text-cyan-ohm" aria-hidden /> {s.place}</span>
                </li>
              ))}
            </ul>
          )}

          <h3 className="mt-7 font-medium text-heading">Try before you come</h3>
          <p className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {w.tryFirst.map((l) => (
              <Link key={l.href} href={l.href} className="link">
                {l.label}
              </Link>
            ))}
          </p>

          <EnquiryButton topic={w.name} label={w.id === "school" ? "Invite us to your school" : "Invite us to your college"} className="mt-7" />
        </li>
      ))}
    </ul>
  );
}
