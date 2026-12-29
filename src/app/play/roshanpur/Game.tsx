"use client";

import { Roshanpur } from "@/components/roshanpur/Roshanpur";
import { useApp } from "@/lib/app-state";
import { emptyTown } from "@/lib/roshanpur/town";

const REPAIR_XP = 25;
const BLACKOUT_XP = 60;

/** Connects the story game to the learner's OHMSETU progress. */
export function Game() {
  const { ready, progress, update, award } = useApp();
  if (!ready) return <div className="slab min-h-[80vh]" aria-busy="true" />;
  return (
    <Roshanpur
      town={progress.roshanpur ?? emptyTown()}
      onTown={(roshanpur) => update((s) => ({ ...s, roshanpur }))}
      onFirstRepair={(m) => award(m.blackout ? BLACKOUT_XP : REPAIR_XP, `Roshanpur: fixed ${m.title.toLowerCase()}`, `roshanpur:${m.id}`)}
    />
  );
}
