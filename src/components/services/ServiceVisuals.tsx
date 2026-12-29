import Link from "next/link";
import { AppWindow, BookOpen, Box, CircuitBoard, CircleHelp, GraduationCap, Lightbulb, PackageCheck, PencilRuler, Search, Waypoints, type LucideIcon } from "lucide-react";
import { JOURNEY, type ServiceId } from "@/data/services";

export const SERVICE_ICON: Record<ServiceId, LucideIcon> = {
  "student-projects": GraduationCap,
  ideation: Lightbulb,
  "circuit-design": Waypoints,
  "pcb-design": CircuitBoard,
  "3d-printing": Box,
  software: AppWindow,
};

/** One icon per journey step, in order. */
const STEP_ICONS: LucideIcon[] = [CircleHelp, Search, Lightbulb, PencilRuler, BookOpen, PackageCheck];

/** The six steps from problem to solution, joined like a circuit trace, with links to the help for each. */
export function JourneyTrack() {
  return (
    <ol className="grid lg:grid-cols-6">
      {JOURNEY.map((s, i) => {
        const Icon = STEP_ICONS[i];
        const last = i === JOURNEY.length - 1;
        return (
          <li key={s.title} className={`relative flex gap-4 lg:block ${last ? "" : "pb-6 lg:pb-0"}`}>
            {!last && <span className="absolute left-[23px] top-12 h-[calc(100%-3rem)] w-0.5 bg-cyan-ohm lg:left-12 lg:top-[23px] lg:h-0.5 lg:w-[calc(100%-3rem)]" aria-hidden />}
            <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 ${last ? "border-saffron bg-saffron text-slab-deep" : "border-cyan-ohm bg-navy-950 text-cyan-ohm"}`} aria-hidden>
              <Icon className="h-5 w-5" />
            </span>
            <div className="pt-2 lg:pr-5 lg:pt-4">
              <p className="text-lg font-semibold leading-tight text-heading">{s.title}</p>
              <p className="mt-1 text-sm text-muted">{s.description}</p>
              {s.links.length > 0 && (
                <ul className="mt-1 flex flex-wrap gap-x-5 lg:mt-2 lg:block">
                  {s.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-block py-2.5 text-sm font-medium text-cyan-ohm underline underline-offset-4 hover:text-heading lg:py-1">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
