import Link from "next/link";
import { AppWindow, Box, CircuitBoard, GraduationCap, Lightbulb, PackageCheck, Waypoints, type LucideIcon } from "lucide-react";
import { JOURNEY, SERVICES, type ServiceId } from "@/data/services";
import { chip, type AccentTone } from "@/components/ui/primitives";

export const SERVICE_STYLE: Record<ServiceId, { icon: LucideIcon; tone: AccentTone }> = {
  "student-projects": { icon: GraduationCap, tone: "pink" },
  ideation: { icon: Lightbulb, tone: "amber" },
  "circuit-design": { icon: Waypoints, tone: "cyan" },
  "pcb-design": { icon: CircuitBoard, tone: "emerald" },
  "3d-printing": { icon: Box, tone: "violet" },
  software: { icon: AppWindow, tone: "sky" },
};

/** The six steps from idea to final product, joined like a circuit trace. */
export function JourneyTrack() {
  return (
    <ol className="grid gap-x-3 gap-y-6 lg:grid-cols-6">
      {JOURNEY.map((s, i) => {
        const { icon: Icon, tone } = s.service ? SERVICE_STYLE[s.service] : { icon: PackageCheck, tone: "emerald" as const };
        const last = i === JOURNEY.length - 1;
        return (
          <li key={s.title} className="relative flex gap-4 lg:flex-col" style={chip(tone)}>
            {!last && (
              <span
                className="absolute left-6 top-12 h-[calc(100%-1.5rem)] w-0.5 bg-[var(--chip)] opacity-40 lg:left-12 lg:top-6 lg:h-0.5 lg:w-[calc(100%-2.25rem)]"
                aria-hidden
              />
            )}
            <span className={`relative h-12 w-12 shrink-0 rounded-2xl ${last ? "btn-gradient inline-flex items-center justify-center" : "icon-chip"}`} aria-hidden>
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-semibold text-heading">
                {s.service ? (
                  <Link href={`/services#${s.service}`} className="hover:underline">
                    {i + 1}. {s.title}
                  </Link>
                ) : (
                  <>
                    {i + 1}. {s.title}
                  </>
                )}
              </p>
              <p className="mt-1 text-sm text-muted">{s.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Compact links to every service, for the homepage. */
export function ServiceTiles() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {SERVICES.map((s) => {
        const { icon: Icon, tone } = SERVICE_STYLE[s.id];
        return (
          <li key={s.id}>
            <Link href={`/services#${s.id}`} className="card card-hover flex h-full items-center gap-4 p-5" style={chip(tone)}>
              <span className="icon-chip h-11 w-11 shrink-0 rounded-xl" aria-hidden>
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-heading">{s.name}</span>
                <span className="block text-sm text-muted">{s.tagline}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
