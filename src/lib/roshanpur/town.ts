import { DISTRICTS, MISSIONS, missionsIn, type DistrictId, type MissionInfo } from "./missions";

/** Saved town: which repairs are done, and when each skill returns as a new fault. */
export interface Repair {
  /** When it was last solved (ISO) */
  at: string;
  tries: number;
  hints: number;
  predicted: boolean;
  result: string;
  /** Clean returns so far */
  level: number;
  /** When the next fault appears (ISO), or null once the skill is secure */
  due: string | null;
}

export interface TownSave {
  repairs: Record<string, Repair>;
}

export const emptyTown = (): TownSave => ({ repairs: {} });

/** Days until a repaired place fails again. */
export const RETURN_DAYS = [1, 3, 7, 21];
const DAY = 86_400_000;

export interface Outcome {
  tries: number;
  hints: number;
  predicted: boolean;
  result: string;
}

export const isDue = (r: Repair | undefined, now: Date) => !!r?.due && new Date(r.due) <= now;

/** A return counts as clean when it took no hints and little guessing. */
const clean = (o: Outcome, m: MissionInfo) => o.hints === 0 && o.tries <= (m.blackout ? 6 : 3);

export function recordRepair(town: TownSave, m: MissionInfo, o: Outcome, now = new Date()): TownSave {
  const prev = town.repairs[m.id];
  let level = prev?.level ?? 0;
  let due = prev?.due ?? null;
  const inDays = (d: number) => new Date(now.getTime() + d * DAY).toISOString();
  if (!prev) due = inDays(RETURN_DAYS[0]);
  else if (isDue(prev, now)) {
    if (clean(o, m)) {
      level += 1;
      due = level < RETURN_DAYS.length ? inDays(RETURN_DAYS[level]) : null;
    } else due = inDays(1);
  }
  return { repairs: { ...town.repairs, [m.id]: { ...o, at: now.toISOString(), level, due } } };
}

export const dueMissions = (town: TownSave, now: Date) => MISSIONS.filter((m) => isDue(town.repairs[m.id], now));

/** Home Street is always open. Clearing a district's blackout opens the next one. */
export function districtOpen(town: TownSave, id: DistrictId): boolean {
  const i = DISTRICTS.findIndex((d) => d.id === id);
  if (!DISTRICTS[i].built) return false;
  if (i === 0) return true;
  // Someone who already has repairs here never gets locked out again.
  if (missionsIn(id).some((m) => town.repairs[m.id])) return true;
  return missionsIn(DISTRICTS[i - 1].id).some((m) => m.blackout && town.repairs[m.id]);
}

/** Missions open one by one. The blackout is open from the start, for learners who already know the topic. */
export function missionOpen(town: TownSave, m: MissionInfo): boolean {
  if (!districtOpen(town, m.district)) return false;
  if (m.blackout || town.repairs[m.id]) return true;
  const list = missionsIn(m.district);
  const i = list.indexOf(m);
  const cleared = list.some((x) => x.blackout && town.repairs[x.id]);
  return i === 0 || cleared || !!town.repairs[list[i - 1].id];
}

/** Which version of a mission to play: the story first, then a new one each time. */
export const variantFor = (town: TownSave, m: MissionInfo) => {
  const r = town.repairs[m.id];
  return r ? r.level + 1 : 0;
};

/** Combine two saves (this device and the account) without losing repairs. */
export function mergeTown(a: TownSave | undefined, b: TownSave | undefined): TownSave | undefined {
  if (!a || !b) return a ?? b;
  const repairs = { ...a.repairs };
  for (const [id, r] of Object.entries(b.repairs)) {
    const cur = repairs[id];
    if (!cur || r.level > cur.level || (r.level === cur.level && r.at > cur.at)) repairs[id] = r;
  }
  return { repairs };
}
