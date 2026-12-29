"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DISTRICTS, MISSIONS, missionsIn, type DistrictId, type MissionInfo } from "@/lib/roshanpur/missions";
import { RETURN_DAYS, districtOpen, dueMissions, isDue, missionOpen, recordRepair, variantFor, type Outcome, type TownSave } from "@/lib/roshanpur/town";
import { MissionPlay } from "./MissionPlay";
import { Street, TownMap } from "./scenes";
import "./roshanpur.css";

interface Props {
  town: TownSave;
  onTown: (next: TownSave) => void;
  /** First-time repairs, so the site can award XP */
  onFirstRepair?: (m: MissionInfo) => void;
}

const NARROW = "(max-width: 700px)";
const subscribe = (cb: () => void) => {
  const q = window.matchMedia(NARROW);
  q.addEventListener("change", cb);
  return () => q.removeEventListener("change", cb);
};
const useNarrow = () => useSyncExternalStore(subscribe, () => window.matchMedia(NARROW).matches, () => false);

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

function Notebook({ town, onClose }: { town: TownSave; onClose: () => void }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  const found = MISSIONS.filter((m) => town.repairs[m.id]).length;
  return (
    <section className="book">
      <div className="bar">
        <h2 ref={ref} tabIndex={-1}>Engineer’s Notebook</h2>
        <button type="button" onClick={onClose}>Back to town</button>
      </div>
      <p className="soft">{found ? "Your own results. Read a page before a fault comes back." : "The old engineer’s pages blew away in the storm. Each repair you make writes a new one."}</p>
      {DISTRICTS.filter((d) => d.built).map((d) => (
        <div key={d.id}>
          <h3>{d.name}</h3>
          <ol className="pages">
            {missionsIn(d.id).map((m) => {
              const r = town.repairs[m.id];
              return (
                <li key={m.id} className={r ? "page" : "page torn"}>
                  <b>{m.title}</b>
                  {r ? (
                    <>
                      <p className="idea">{m.idea}</p>
                      <p>{r.result}</p>
                    </>
                  ) : (
                    <p>This page is still missing.</p>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </section>
  );
}

export function Roshanpur({ town, onTown, onFirstRepair }: Props) {
  const narrow = useNarrow();
  // The player's clock is read once per visit to the map, so faults do not appear mid-repair.
  const [now, setNow] = useState(() => new Date());
  const due = dueMissions(town, now);
  const [district, setDistrict] = useState<DistrictId>(() => due[0]?.district ?? [...DISTRICTS].reverse().find((d) => districtOpen(town, d.id) && missionsIn(d.id).some((m) => !town.repairs[m.id]))?.id ?? "home");
  const [view, setView] = useState<{ at: "town" } | { at: "book" } | { at: "mission"; info: MissionInfo; variant: number; review: boolean; run: number }>({ at: "town" });
  const [level, setLevel] = useState(0);
  const [sound, setSound] = useState(true);
  const top = useRef<HTMLDivElement>(null);
  const onLight = useCallback((v: number) => setLevel(v), []);

  const show = (next: typeof view) => {
    setView(next);
    top.current?.scrollIntoView({ block: "start" });
  };
  const start = (info: MissionInfo) => {
    setDistrict(info.district);
    setLevel(0);
    show({ at: "mission", info, variant: variantFor(town, info), review: isDue(town.repairs[info.id], now), run: Date.now() });
  };
  const solved = (info: MissionInfo) => (o: Outcome) => {
    if (!town.repairs[info.id]) onFirstRepair?.(info);
    onTown(recordRepair(town, info, o));
  };

  const works = (m: MissionInfo) => !!town.repairs[m.id] && !isDue(town.repairs[m.id], now);
  const light = Object.fromEntries(DISTRICTS.map((d) => { const l = missionsIn(d.id); return [d.id, l.length ? l.filter(works).length / l.length : 0]; })) as Record<DistrictId, number>;
  const done = MISSIONS.filter((m) => town.repairs[m.id]).length;
  const here = DISTRICTS.find((d) => d.id === district)!;
  const open = districtOpen(town, district);
  const list = missionsIn(district);

  const playing = view.at === "mission" ? view : null;
  const after = playing && !playing.review ? missionsIn(playing.info.district).find((m) => !town.repairs[m.id] && missionOpen(town, m) && m.id !== playing.info.id) : undefined;

  return (
    <div className="rosh" ref={top}>
      <header>
        <div>
          <h1>Roshanpur</h1>
          <p>{playing ? DISTRICTS.find((d) => d.id === playing.info.district)?.name : "Bring the light back"}</p>
        </div>
        <div className="row">
          {playing ? (
            <button type="button" onClick={() => { setNow(new Date()); show({ at: "town" }); }}>Town map</button>
          ) : (
            view.at === "town" && <button type="button" onClick={() => show({ at: "book" })}>Notebook</button>
          )}
          <button type="button" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? "Sound on" : "Sound off"}</button>
        </div>
      </header>

      {view.at === "book" && <Notebook town={town} onClose={() => show({ at: "town" })} />}

      {playing && (
        <>
          <Street district={playing.info.district} narrow={narrow} focus={missionsIn(playing.info.district).indexOf(playing.info)} lit={missionsIn(playing.info.district).map((m) => (m.id === playing.info.id ? level : works(m) ? 1 : 0))} />
          <MissionPlay
            key={`${playing.info.id}-${playing.run}`}
            info={playing.info}
            variant={playing.variant}
            sound={sound}
            onLight={onLight}
            onSolved={solved(playing.info)}
            nextLabel={after ? `Next: ${after.title}` : "Back to town"}
            onLeave={() => { if (after) return start(after); setNow(new Date()); show({ at: "town" }); }}
          />
        </>
      )}

      {view.at === "town" && (
        <>
          <TownMap light={light} selected={district} narrow={narrow} onSelect={setDistrict} />
          <div className="town">
            <nav className="districts" aria-label="Districts">
              {DISTRICTS.map((d) => (
                <button key={d.id} type="button" aria-pressed={d.id === district} onClick={() => setDistrict(d.id)}>
                  {d.name}
                  <small>{!d.built ? "Coming later" : !districtOpen(town, d.id) ? "Locked" : due.some((m) => m.district === d.id) ? `${due.filter((m) => m.district === d.id).length} broken again` : `${missionsIn(d.id).filter((m) => town.repairs[m.id]).length} of ${missionsIn(d.id).length} fixed`}</small>
                </button>
              ))}
            </nav>
            <div className="panel">
              <div>
                <h2>{here.name}</h2>
                <p>{here.about}</p>
                {done === 0 && <p className="soft">A storm has put out every light in Roshanpur. The old engineer has retired, and the job is yours. Fix one place at a time.</p>}
                {due.length > 0 && <p className="note bad">{due.length === 1 ? "A fault has come back" : `${due.length} faults have come back`}: {due.map((m) => m.place).join(", ")}. Can you still fix {due.length === 1 ? "it" : "them"} without help?</p>}
                {done > 0 && due.length === 0 && <p className="soft">Repaired places fail again after {days(RETURN_DAYS[0])}, then {RETURN_DAYS.slice(1, -1).join(", ")} and {days(RETURN_DAYS[RETURN_DAYS.length - 1])}, to check that you still remember.</p>}
                {!here.built && <p className="soft">This district is still dark. It is being built.</p>}
                {here.built && !open && <p className="soft">Finish the blackout in {DISTRICTS[DISTRICTS.indexOf(here) - 1].name} to open this district.</p>}
              </div>
              {here.built && (
                <ol className="jobs">
                  {list.map((m) => {
                    const r = town.repairs[m.id];
                    const back = isDue(r, now);
                    return (
                      <li key={m.id}>
                        <button type="button" disabled={!missionOpen(town, m)} onClick={() => start(m)} className={back ? "back" : r ? "done" : undefined}>
                          <span className="bulb" aria-hidden="true" />
                          <span>
                            <b>{m.title}</b>
                            <small>{back ? "Broken again" : r ? "Fixed. Play again with new parts" : m.blackout ? "Blackout: no hints. Clears the district" : missionOpen(town, m) ? "Needs repair" : "Fix the one before first"}</small>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>
        </>
      )}

      <p className="safe">Every circuit here runs on batteries. Never open or touch mains wiring at home. Readings come from the OHMSETU circuit solver. Wires and signs are simplified so you can check the sums by hand.</p>
    </div>
  );
}
