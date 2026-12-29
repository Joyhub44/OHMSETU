"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { read, type Bench as BenchState, type TrayItem } from "@/lib/roshanpur/engine";
import type { MissionInfo, Verdict } from "@/lib/roshanpur/missions";
import type { Outcome } from "@/lib/roshanpur/town";
import { Bench, ItemIcon } from "./Bench";
import { play, type Tune } from "./sound";

type Step = "predict" | "repair" | "why";
type Note = { tone: "" | "good" | "bad"; text: string } | null;

interface Props {
  info: MissionInfo;
  variant: number;
  sound: boolean;
  /** Reports how brightly the place is lit, for the street above */
  onLight: (level: number) => void;
  onSolved: (o: Outcome) => void;
  onLeave: () => void;
  nextLabel: string;
}

/** Failed tries before a hint appears, and before a guessing learner gets new numbers. */
const HINT_AFTER = 3;
const REGEN_AFTER = 5;

export function MissionPlay({ info, variant: firstVariant, sound, onLight, onSolved, onLeave, nextLabel }: Props) {
  const [variant, setVariant] = useState(firstVariant);
  const [m, setM] = useState(() => info.make(firstVariant));
  const [s, setS] = useState<BenchState>(m.start);
  const [step, setStep] = useState<Step>("predict");
  const [guess, setGuess] = useState<number | null>(null);
  const [fails, setFails] = useState(0);
  const [recent, setRecent] = useState(0);
  const [hints, setHints] = useState(0);
  const [note, setNote] = useState<Note>(null);
  const [ghost, setGhost] = useState<{ item: TrayItem; x: number; y: number } | null>(null);
  const drag = useRef<{ item: TrayItem; x: number; y: number; moved: boolean } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const r = read(m.circuit, m.tray, s);
  const live = step === "repair";
  const load = m.circuit.parts.find((p) => p.id === "load");
  const level = s.burnt ? 0 : Math.min(1, Math.abs(r.ma("load")) / (load?.full ?? 100));
  const ding = (t: Tune) => sound && play(t);

  useEffect(() => onLight(level), [level, onLight]);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    // On a phone the result can be above the screen when the repair works
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [step]);

  /** Everything the learner has now tried or measured with the power on. */
  const withSeen = (b: BenchState): BenchState => ({ ...b, seen: [...new Set([...b.seen, b.probe, ...Object.values(b.fitted)])] });

  const settle = (b: BenchState, v: Verdict, tries: number, hintsUsed: number, guessed: number | null) => {
    setStep("why");
    setNote(null);
    ding(info.id === "doorbell" ? "bell" : "good");
    onSolved({ tries, hints: hintsUsed, predicted: guessed === m.predict.ans, result: m.result(read(m.circuit, m.tray, b), b) });
  };

  const predict = (i: number) => {
    setGuess(i);
    setStep("repair");
    if (!m.predict.reveal) {
      setNote({ tone: "", text: `Good, now test your idea. ${m.how}` });
      return;
    }
    const on = withSeen({ ...s, on: true });
    const v = m.check(read(m.circuit, m.tray, on), on);
    const right = i === m.predict.ans;
    setS({ ...on, burnt: v.kind === "burn" });
    setNote({ tone: right ? "good" : "bad", text: `${right ? "You predicted it." : "Not this time."} ${v.msg}` });
    ding(right ? "part" : "bad");
  };

  const pick = (id: string) => {
    if (!live) return;
    const item = m.tray.find((t) => t.id === id);
    // Changing a part always switches off first, as on a real bench. Seen items stay counted.
    setS({ ...m.pick(s, id), on: false, burnt: false, seen: s.seen });
    setNote({ tone: "", text: `${item?.icon === "turn" ? `Cell ${id[1]} turned` : item?.icon === "wire" ? `Wire ${id[1]} replaced` : `${item?.label} fitted`}. ${m.verbs.on} to test it.` });
    ding("pick");
  };

  const flip = () => {
    if (!live) return;
    if (s.burnt) {
      setS({ ...s, burnt: false, on: false });
      setNote({ tone: "", text: "Replaced. Choose a different part before you switch on." });
      return;
    }
    if (s.on) {
      setS({ ...s, on: false });
      setNote(null);
      return;
    }
    const on = withSeen({ ...s, on: true });
    const v = m.check(read(m.circuit, m.tray, on), on);
    setS({ ...on, burnt: v.kind === "burn" });
    if (v.kind === "good") return settle(on, v, fails + 1, hints, guess);
    if (v.kind === "part") {
      setNote({ tone: "good", text: v.msg });
      ding("part");
      return;
    }
    setFails(fails + 1);
    setRecent(recent + 1);
    ding(v.kind === "burn" ? "burn" : "bad");
    if (info.regen && recent + 1 >= REGEN_AFTER) {
      const next = info.make(variant + 1);
      setVariant(variant + 1);
      setM(next);
      setS(next.start);
      setStep("predict");
      setGuess(null);
      setRecent(0);
      setNote({ tone: "", text: "Guessing is hard work! Here is the same problem with new numbers. Try working it out first." });
      return;
    }
    setNote({ tone: "bad", text: v.msg });
    if (recent + 1 === HINT_AFTER && hints === 0 && m.hints.length) setHints(1);
  };

  const probe = (id: string) => {
    const next = s.on && live ? withSeen({ ...s, probe: id }) : { ...s, probe: id };
    setS(next);
    if (!s.on || !live || s.burnt) return;
    const v = m.check(read(m.circuit, m.tray, next), next);
    if (v.kind === "good") settle(next, v, Math.max(fails, 1), hints, guess);
  };

  /* Drag a part onto the gap. A plain tap or key press works too. */
  const down = (e: ReactPointerEvent, item: TrayItem) => {
    if (live && (item.icon === "resistor" || item.icon === "thing")) drag.current = { item, x: e.clientX, y: e.clientY, moved: false };
  };
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) d.moved = true;
      if (d.moved) setGhost({ item: d.item, x: e.clientX, y: e.clientY });
    };
    const cancel = () => {
      drag.current = null;
      setGhost(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointercancel", cancel);
    };
  }, []);
  useEffect(() => {
    const up = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      setGhost(null);
      if (!d?.moved) return;
      const box = root.current?.querySelector("[data-slot]")?.getBoundingClientRect();
      const near = 30;
      if (box && e.clientX > box.left - near && e.clientX < box.right + near && e.clientY > box.top - near && e.clientY < box.bottom + near) pick(d.item.id);
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  });

  const reading = m.probes.find((p) => p.id === s.probe) ?? m.probes[0];
  const why = step === "why" ? m.explain(r, s) : null;
  const total = why?.split?.reduce((a, x) => a + x.volts, 0) ?? 1;

  return (
    <div className="play" ref={root}>
      <section className="talk" aria-live="polite">
        <h2 ref={heading} tabIndex={-1}>{step === "predict" ? m.heading : step === "repair" ? m.goal : "Fixed!"}</h2>
        {step === "predict" && (
          <>
            {note && <p className="note">{note.text}</p>}
            <p className="soft">{m.say}</p>
            <p className="ask">{m.predict.q}</p>
            <div className="opts">
              {m.predict.opts.map((o, i) => (
                <button key={o} type="button" onClick={() => predict(i)}>{o}</button>
              ))}
            </div>
          </>
        )}
        {step === "repair" && (
          <>
            <p className="soft">{m.how}</p>
            <div className="act">
              {m.hints.slice(0, hints).map((h) => (
                <p key={h} className="hint">{h}</p>
              ))}
              {note && <p className={`note ${note.tone}`}>{note.text}</p>}
              <div className="row">
                <button type="button" className="go" onClick={flip}>{s.burnt ? m.verbs.fresh : s.on ? m.verbs.off : m.verbs.on}</button>
                {m.hints.length > 0 && (
                  <button type="button" disabled={hints >= m.hints.length} onClick={() => setHints(hints + 1)}>{hints ? "Another hint" : "Hint"}</button>
                )}
              </div>
            </div>
          </>
        )}
        {why && (
          <>
            {why.split && (
              <div className="split">
                {why.split.map((x) => (
                  <div key={x.label} style={{ flexGrow: x.volts / total }}>
                    {x.label}
                    <br />
                    {x.volts} V
                  </div>
                ))}
              </div>
            )}
            {why.eq && <p className="eq">{why.eq}</p>}
            <p>{why.text}</p>
            <p className="soft">
              You predicted “{m.predict.opts[guess ?? 0]}”. {guess === m.predict.ans ? "That was right." : `The answer was “${m.predict.opts[m.predict.ans]}”.`}
            </p>
            <p className="note good">Added to your notebook: {info.idea}</p>
            <button type="button" className="go" onClick={onLeave}>{nextLabel}</button>
          </>
        )}
      </section>

      <section className="bench" aria-label="Repair bench">
        <Bench m={m} s={s} r={r} live={live} onPick={pick} onFlip={flip} onProbe={probe} />
        <div className="meter">
          <output aria-label={`Meter: ${reading.label}`}>{reading.read(r)}</output>
          <div className="row">
            {m.probes.map((p) => (
              <button key={p.id} type="button" aria-pressed={s.probe === p.id} onClick={() => probe(p.id)}>{p.label}</button>
            ))}
          </div>
        </div>
        <div className={`tray n${m.tray.length}`} role="group" aria-label="Parts">
          {m.tray.map((t) => (
            <button key={t.id} type="button" disabled={!live} aria-pressed={Object.values(s.fitted).includes(t.id)} onPointerDown={(e) => down(e, t)} onClick={() => pick(t.id)} className={t.icon === "resistor" || t.icon === "thing" ? "grab" : undefined}>
              <svg viewBox="0 0 100 32" aria-hidden="true">
                <ItemIcon item={t} />
              </svg>
              {t.label}
            </button>
          ))}
        </div>
      </section>
      {ghost && (
        <svg className="ghost" viewBox="0 0 100 32" style={{ left: ghost.x, top: ghost.y }} aria-hidden="true">
          <ItemIcon item={ghost.item} />
        </svg>
      )}
    </div>
  );
}
