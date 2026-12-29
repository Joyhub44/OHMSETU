import Link from "next/link";
import { AppWindow, Box, CircuitBoard, GraduationCap, Lightbulb, PackageCheck, Waypoints, type LucideIcon } from "lucide-react";
import { JOURNEY, type ServiceId } from "@/data/services";

export const SERVICE_ICON: Record<ServiceId, LucideIcon> = {
  "student-projects": GraduationCap,
  ideation: Lightbulb,
  "circuit-design": Waypoints,
  "pcb-design": CircuitBoard,
  "3d-printing": Box,
  software: AppWindow,
};

/** The six steps from idea to final product, joined like a circuit trace. Each step opens its service. */
export function JourneyTrack() {
  return (
    <ol className="grid lg:grid-cols-6">
      {JOURNEY.map((s, i) => {
        const Icon = s.service ? SERVICE_ICON[s.service] : PackageCheck;
        const last = i === JOURNEY.length - 1;
        const body = (
          <>
            <span className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 ${last ? "border-saffron bg-saffron text-slab-deep" : "border-cyan-ohm bg-navy-950 text-cyan-ohm transition-colors group-hover:bg-cyan-ohm group-hover:text-on-accent"}`} aria-hidden>
              <Icon className="h-5 w-5" />
            </span>
            <span className="block pt-2 lg:pr-4 lg:pt-4">
              <span className={`block text-lg font-semibold leading-tight text-heading ${s.service ? "group-hover:underline" : ""}`}>{s.title}</span>
              <span className="mt-1 block text-sm text-muted">{s.description}</span>
            </span>
          </>
        );
        return (
          <li key={s.title} className="relative">
            {!last && <span className="absolute left-[23px] top-12 h-[calc(100%-3rem)] w-0.5 bg-cyan-ohm lg:left-12 lg:top-[23px] lg:h-0.5 lg:w-[calc(100%-3rem)]" aria-hidden />}
            {s.service ? (
              <Link href={`/services#${s.service}`} className="group flex gap-4 pb-6 lg:block lg:pb-0">
                {body}
              </Link>
            ) : (
              <div className="flex gap-4 lg:block">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
