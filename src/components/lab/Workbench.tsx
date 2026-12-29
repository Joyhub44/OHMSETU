"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Cable, Download, FolderOpen, MousePointer2, Pause, Play, RotateCcw, Save, Share2, Trash2, Upload, X, FileCode2,
} from "lucide-react";
import {
  PART_LABEL, PIN_COUNT, PIN_NAMES, PRESETS, buildNetlist, emptyDoc, nextId, occupiedHoles, stripOf, toSpice, validateDoc,
  type CircuitDoc, type Part, type PartType,
} from "@/lib/lab/breadboard";
import { solveCircuit, type SolveResult } from "@/lib/sim/solver";
import { LED_COLORS } from "@/lib/sim/models";
import { formatSI, parseSI } from "@/lib/format";
import { e12Range } from "@/lib/resistor";
import { useApp } from "@/lib/app-state";
import { Plot } from "@/components/visuals/Plot";
import { ModeBadge } from "@/components/ui/primitives";
import { BreadboardView } from "./BreadboardView";
import {
  decodeShare, deleteLocalCircuit, encodeShare, listCloudCircuits, listLocalCircuits, saveCloudCircuit, saveLocalCircuit, type SavedCircuit,
} from "@/lib/lab/storage";

type Tool = "select" | "probe" | PartType;

const TOOLS: Array<{ key: Tool; label: string; hint: string }> = [
  { key: "select", label: "Select", hint: "Click a part to inspect or edit it. Click a push button to press/release it." },
  { key: "wire", label: "Wire", hint: "Click two holes to connect them with a jumper." },
  { key: "resistor", label: "Resistor", hint: "Click two holes for the resistor's legs." },
  { key: "led", label: "LED", hint: "Click the anode (+) hole, then the cathode (−) hole." },
  { key: "diode", label: "Diode", hint: "Click the anode hole, then the cathode (banded end) hole." },
  { key: "zener", label: "Zener", hint: "Click the anode hole, then the cathode hole." },
  { key: "capacitor", label: "Capacitor", hint: "Click the + lead hole, then the − lead hole." },
  { key: "switch", label: "Button", hint: "Click two holes for the push button's terminals." },
  { key: "npn", label: "NPN", hint: "Click the collector, then base, then emitter holes." },
  { key: "probe", label: "Probes", hint: "Click to place the red (V+) probe, then the black (COM) probe." },
];

const WIRE_COLORS = ["#22d3ee", "#f97316", "#a3e635", "#f43f5e", "#eab308", "#a78bfa"];
const SPEEDS = [
  { label: "1 ms per second", value: 1e-3 },
  { label: "10 ms per second", value: 1e-2 },
  { label: "100 ms per second", value: 0.1 },
  { label: "1 s per second", value: 1 },
];

export function Workbench() {
  const params = useSearchParams();
  const { user, recordSimulation } = useApp();
  const [doc, setDoc] = useState<CircuitDoc>(() => structuredClone(PRESETS["led-basic"].doc));
  const [tool, setTool] = useState<Tool>("select");
  const [pending, setPending] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverHole, setHoverHole] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [meterMode, setMeterMode] = useState<"V" | "A">("V");
  const [savedId, setSavedId] = useState<string | undefined>();
  const [showLibrary, setShowLibrary] = useState(false);
  const [library, setLibrary] = useState<SavedCircuit[]>([]);
  const [showSpice, setShowSpice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Load preset or shared circuit from URL
  useEffect(() => {
    const preset = params.get("preset");
    const hash = typeof window !== "undefined" ? window.location.hash : "";
    let next: CircuitDoc | null = null;
    if (hash.startsWith("#c=")) next = decodeShare(hash.slice(3));
    else if (preset && PRESETS[preset]) next = structuredClone(PRESETS[preset].doc);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initialise from URL once
    if (next) setDoc(next);
  }, [params]);

  const probes = useMemo(() => doc.probes ?? { red: null, black: null }, [doc.probes]);
  const netlist = useMemo(() => buildNetlist(doc), [doc]);
  const hasCaps = doc.parts.some((p) => p.type === "capacitor");
  const occupied = useMemo(() => occupiedHoles(doc.parts), [doc.parts]);

  // ---------- Simulation ----------
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [result, setResult] = useState<SolveResult | null>(null);
  const [simTime, setSimTime] = useState(0);
  const [scope, setScope] = useState<Array<[number, number]>>([]);
  const capRef = useRef<Record<string, number>>({});
  const timeRef = useRef(0);
  const scopeRef = useRef<Array<[number, number]>>([]);
  const recorded = useRef(false);

  const probeVoltage = useCallback(
    (r: SolveResult | null): number | null => {
      if (!r?.ok || !probes.red || !probes.black) return null;
      const nr = netlist.netOfHole(probes.red);
      const nb = netlist.netOfHole(probes.black);
      const vr = nr === "0" ? 0 : r.nodeVoltages[nr];
      const vb = nb === "0" ? 0 : r.nodeVoltages[nb];
      if (vr === undefined || vb === undefined) return null;
      return vr - vb;
    },
    [netlist, probes],
  );

  // Recompute whenever the circuit changes
  useEffect(() => {
    capRef.current = {};
    timeRef.current = 0;
    scopeRef.current = [];
    const r = hasCaps ? solveCircuit(netlist.elements, { dt: speed / 600, capVoltages: {} }) : solveCircuit(netlist.elements);
    if (hasCaps && r.ok) capRef.current = r.capVoltages;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- derived simulation state
    setResult(r);
    setSimTime(0);
    setScope([]);
  }, [netlist, hasCaps, speed]);

  // Transient loop
  useEffect(() => {
    if (!running || !hasCaps) return;
    let raf = 0;
    let last = performance.now();
    let lastPaint = 0;
    const step = (now: number) => {
      const frameDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sub = 10;
      const dt = (speed * frameDt) / sub;
      let r: SolveResult | null = null;
      for (let i = 0; i < sub && dt > 0; i++) {
        r = solveCircuit(netlist.elements, { dt, capVoltages: capRef.current });
        if (!r.ok) break;
        capRef.current = r.capVoltages;
        timeRef.current += dt;
      }
      if (r) {
        const v = probeVoltage(r);
        if (v !== null) {
          scopeRef.current.push([timeRef.current, v]);
          if (scopeRef.current.length > 900) scopeRef.current.shift();
        }
        if (now - lastPaint > 50) {
          lastPaint = now;
          setResult(r);
          setSimTime(timeRef.current);
          setScope([...scopeRef.current]);
        }
        if (!r.ok) {
          setRunning(false);
          return;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running, hasCaps, speed, netlist, probeVoltage]);

  useEffect(() => {
    if (recorded.current || !result?.ok) return;
    const active = netlist.partIds.some((id) => Math.abs(result.elements[id]?.current ?? 0) > 1e-6);
    if (active) {
      recorded.current = true;
      recordSimulation();
    }
  }, [result, netlist.partIds, recordSimulation]);

  // ---------- Editing ----------
  const update = (fn: (d: CircuitDoc) => CircuitDoc) => setDoc((d) => fn(structuredClone(d)));
  const selected = doc.parts.find((p) => p.id === selectedId) ?? null;

  const onHoleClick = (hole: string) => {
    setMessage(null);
    if (tool === "select") {
      setSelectedId(occupied.get(hole) ?? null);
      return;
    }
    if (tool === "probe") {
      update((d) => {
        const pr = d.probes ?? { red: null, black: null };
        if (!pr.red || (pr.red && pr.black)) d.probes = { red: hole, black: pr.red && pr.black ? null : pr.black };
        else d.probes = { ...pr, black: hole };
        return d;
      });
      return;
    }
    if (occupied.has(hole)) {
      setMessage(`Hole ${hole} already holds a leg of ${occupied.get(hole)}. Each hole takes one lead.`);
      return;
    }
    if (pending.includes(hole)) return;
    const next = [...pending, hole];
    if (next.length < PIN_COUNT[tool]) {
      setPending(next);
      return;
    }
    const id = nextId(doc.parts, tool);
    const part: Part = { id, type: tool, pins: next, props: {} };
    if (tool === "resistor") part.props.resistance = 1000;
    if (tool === "led") part.props.color = "red";
    if (tool === "capacitor") part.props.capacitance = 100e-6;
    if (tool === "switch") part.props.closed = false;
    if (tool === "wire") part.props.wireColor = WIRE_COLORS[doc.parts.filter((p) => p.type === "wire").length % WIRE_COLORS.length];
    update((d) => ({ ...d, parts: [...d.parts, part] }));
    setPending([]);
    setSelectedId(tool === "wire" ? null : id);
  };

  const onPartClick = (id: string) => {
    if (tool === "probe" || (tool !== "select" && pending.length === 0 && tool !== "wire")) {
      // allow clicking a part while placing only to select it
    }
    setSelectedId(id);
    const p = doc.parts.find((x) => x.id === id);
    if (p?.type === "switch" && tool === "select") update((d) => ({ ...d, parts: d.parts.map((x) => (x.id === id ? { ...x, props: { ...x.props, closed: !x.props.closed } } : x)) }));
  };

  const removePart = useCallback((id: string) => {
    setDoc((d) => ({ ...d, parts: d.parts.filter((p) => p.id !== id) }));
    setSelectedId(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === "Escape") {
        setPending([]);
        setSelectedId(null);
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) removePart(selectedId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, removePart]);

  const setProp = (id: string, props: Partial<Part["props"]>) => update((d) => ({ ...d, parts: d.parts.map((p) => (p.id === id ? { ...p, props: { ...p.props, ...props } } : p)) }));

  // ---------- Save / load ----------
  const save = async () => {
    const entry = saveLocalCircuit(doc, savedId);
    setSavedId(entry.id);
    let msg = `Saved “${doc.name}” in this browser.`;
    if (user) {
      const r = await saveCloudCircuit(user.id, doc);
      msg = r.error ? `${msg} Cloud sync failed: ${r.error}` : `Saved “${doc.name}” to your account.`;
    }
    setMessage(msg);
  };
  const openLibrary = async () => {
    const local = listLocalCircuits();
    const cloud = user ? await listCloudCircuits(user.id) : [];
    setLibrary([...cloud, ...local]);
    setShowLibrary(true);
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${doc.name.replace(/[^a-z0-9-_]+/gi, "_")}.ohmsetu.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importJson = async (file: File) => {
    if (file.size > 200_000) return setMessage("File too large.");
    try {
      const d = validateDoc(JSON.parse(await file.text()));
      if (!d) return setMessage("That file is not a valid OHMSETU circuit.");
      setDoc(d);
      setMessage(`Imported “${d.name}”.`);
    } catch {
      setMessage("Could not read that file.");
    }
  };
  const share = async () => {
    const url = `${window.location.origin}/lab#c=${encodeShare(doc)}`;
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Share link copied to clipboard.");
    } catch {
      setMessage(url);
    }
  };

  // ---------- Derived readings ----------
  const vProbe = probeVoltage(result);
  const selResult = selected && result?.ok ? result.elements[selected.id] : undefined;
  const supplyRes = result?.ok ? result.elements.SUPPLY : undefined;
  const partWarnings: string[] = [];
  if (result?.ok) {
    for (const p of doc.parts) {
      const e = result.elements[p.id];
      if (!e) continue;
      if (p.type === "led" && e.current > 0.03) partWarnings.push(`${p.id} carries ${formatSI(e.current, "A")}: above the ~30 mA LED rating. A real LED would be damaged.`);
      if (p.type === "resistor" && e.power > 0.25) partWarnings.push(`${p.id} dissipates ${formatSI(e.power, "W")}: above a ¼ W rating.`);
      if (p.type === "npn" && Math.abs(e.current) > 0.6) partWarnings.push(`${p.id} collector current exceeds the 2N2222A's 600 mA rating.`);
      if ((p.type === "led" || p.type === "capacitor") && e.voltage < -5 && p.type === "led") partWarnings.push(`${p.id} is reverse-biased beyond its ~5 V rating.`);
      if (p.type === "capacitor" && e.voltage < -0.5) partWarnings.push(`${p.id} is an electrolytic connected with reverse polarity.`);
    }
    if (supplyRes && supplyRes.current > 2) partWarnings.push(`Supply current is ${formatSI(supplyRes.current, "A")}: likely a short circuit.`);
  }
  const hoverInfo = hoverHole
    ? (() => {
        const net = netlist.netOfHole(hoverHole);
        const v = result?.ok ? (net === "0" ? 0 : result.nodeVoltages[net]) : undefined;
        return `${hoverHole} · strip ${stripOf(hoverHole)}${v !== undefined ? ` · ${formatSI(v, "V")}` : " · not connected"}`;
      })()
    : null;
  const currentTool = TOOLS.find((t) => t.key === tool)!;

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-3">
        {/* Top bar */}
        <div className="card flex flex-wrap items-center gap-2 p-3">
          <input
            value={doc.name}
            onChange={(e) => setDoc((d) => ({ ...d, name: e.target.value.slice(0, 80) }))}
            aria-label="Circuit name"
            className="min-w-48 flex-1 rounded-lg border border-line bg-navy-950 px-3 py-1.5 text-sm"
          />
          <select
            aria-label="Load an example circuit"
            value=""
            onChange={(e) => {
              const p = PRESETS[e.target.value];
              if (p) {
                setDoc(structuredClone(p.doc));
                setSelectedId(null);
                setPending([]);
                setRunning(false);
                setSavedId(undefined);
                setMessage(p.description);
              }
            }}
            className="rounded-lg border border-line bg-navy-950 px-2 py-1.5 text-sm"
          >
            <option value="">Load an example…</option>
            {Object.entries(PRESETS).map(([k, p]) => (
              <option key={k} value={k}>{p.title}</option>
            ))}
          </select>
          <IconBtn onClick={save} label="Save" text="Save"><Save className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={openLibrary} label="My circuits" text="My circuits"><FolderOpen className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={exportJson} label="Download circuit file"><Download className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={() => fileRef.current?.click()} label="Open circuit file"><Upload className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={() => setShowSpice((s) => !s)} label="SPICE netlist"><FileCode2 className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={share} label="Copy share link" text="Share"><Share2 className="h-4 w-4" /></IconBtn>
          <IconBtn onClick={() => { setDoc(emptyDoc()); setSelectedId(null); setSavedId(undefined); setRunning(false); }} label="New empty board" text="Clear board"><Trash2 className="h-4 w-4" /></IconBtn>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        </div>

        {/* Tools */}
        <div className="card flex flex-wrap gap-1.5 p-2" role="toolbar" aria-label="Breadboard tools">
          {TOOLS.map((t) => (
            <button
              key={t.key}
              onClick={() => { setTool(t.key); setPending([]); }}
              aria-pressed={tool === t.key}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium sm:py-1.5 sm:text-xs ${tool === t.key ? "bg-cyan-ohm text-on-accent" : "text-muted hover:bg-navy-800 hover:text-ink"}`}
            >
              {t.key === "select" ? <MousePointer2 className="h-3.5 w-3.5" aria-hidden /> : t.key === "wire" ? <Cable className="h-3.5 w-3.5" aria-hidden /> : null}
              {t.label}
            </button>
          ))}
        </div>

        <p className="min-h-5 px-1 text-xs text-muted" aria-live="polite">
          {pending.length > 0
            ? `Placing ${PART_LABEL[tool as PartType]}: now click the ${PIN_NAMES[tool as PartType][pending.length]} hole (Esc to cancel).`
            : currentTool.hint}
        </p>

        <p className="px-1 text-xs text-muted md:hidden">Swipe the board sideways to see all 30 columns.</p>
        <div className="overflow-x-auto rounded-2xl border border-line bg-navy-900 p-2">
          <BreadboardView
            parts={doc.parts}
            result={result}
            selectedId={selectedId}
            pending={pending}
            hoverHole={hoverHole}
            probes={probes}
            occupied={occupied}
            onHoleClick={onHoleClick}
            onHoleHover={setHoverHole}
            onPartClick={onPartClick}
            supplyOn={doc.supplyOn}
            supplyVoltage={doc.supplyVoltage}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
          <span className="font-mono text-muted">{hoverInfo ?? "Point at or tap a hole to see its strip and voltage."}</span>
          <ModeBadge mode="simulated" />
        </div>

        {message && (
          <p className="flex items-start justify-between gap-3 rounded-xl border border-cyan-ohm/30 bg-cyan-ohm/5 px-3 py-2 text-sm text-ink" role="status">
            <span className="break-all">{message}</span>
            <button onClick={() => setMessage(null)} aria-label="Dismiss"><X className="h-4 w-4 text-muted" /></button>
          </p>
        )}
        {result && !result.ok && <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{result.error}</p>}
        {[...netlist.warnings, ...partWarnings].map((w) => (
          <p key={w} className="rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-sm text-warn">{w}</p>
        ))}

        {showSpice && (
          <pre className="overflow-auto rounded-xl border border-line bg-[#040816] p-4 text-xs text-[#d6e2f5]">{toSpice(doc)}</pre>
        )}
      </div>

      {/* Instruments */}
      <aside className="space-y-3" aria-label="Instruments">
        <Instrument title="DC power supply">
          <div className="flex items-center justify-between">
            <span className="font-mono text-2xl text-cyan-ohm">{doc.supplyVoltage.toFixed(1)} V</span>
            <button
              onClick={() => setDoc((d) => ({ ...d, supplyOn: !d.supplyOn }))}
              aria-pressed={doc.supplyOn}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${doc.supplyOn ? "bg-emerald-ohm text-on-accent" : "bg-navy-700 text-muted"}`}
            >
              {doc.supplyOn ? "OUTPUT ON" : "OUTPUT OFF"}
            </button>
          </div>
          <input type="range" min={0} max={15} step={0.1} value={doc.supplyVoltage} onChange={(e) => setDoc((d) => ({ ...d, supplyVoltage: Number(e.target.value) }))} aria-label="Supply voltage" className="mt-3 w-full" />
          <p className="mt-1 font-mono text-xs text-muted">Supplying {supplyRes ? formatSI(supplyRes.current, "A") : "0 A"} · {supplyRes ? formatSI(-supplyRes.power, "W") : "0 W"}</p>
        </Instrument>

        <Instrument title="Digital multimeter">
          <div className="mb-2 flex gap-1">
            {(["V", "A"] as const).map((m) => (
              <button key={m} onClick={() => setMeterMode(m)} aria-pressed={meterMode === m} className={`flex-1 rounded-md py-2.5 sm:py-1 text-xs font-bold ${meterMode === m ? "bg-cyan-ohm text-on-accent" : "bg-navy-800 text-muted"}`}>
                {m === "V" ? "V DC (probes)" : "A DC (selected part)"}
              </button>
            ))}
          </div>
          <div className="rounded-lg border border-[#2b3b2b] bg-[#0d1a10] px-3 py-3 text-right font-mono text-3xl text-[#8dff9a]" aria-live="polite">
            {meterMode === "V"
              ? vProbe === null
                ? probes.red && probes.black ? "OPEN" : "— — —"
                : formatSI(vProbe, "V", 4)
              : selResult
                ? formatSI(selResult.current, "A", 4)
                : "— — —"}
          </div>
          <p className="mt-2 text-xs text-muted">
            {meterMode === "V"
              ? probes.red && probes.black
                ? `Red at ${probes.red}, black at ${probes.black}. Use the Probes tool to move them.`
                : "Choose the Probes tool, then click two holes."
              : selected
                ? `Current through ${selected.id}${selected.type === "npn" ? " (collector)" : ""}.`
                : "Select a part to measure the current through it."}
          </p>
        </Instrument>

        {hasCaps && (
          <Instrument title="Oscilloscope · transient">
            <div className="flex items-center gap-2">
              <button onClick={() => setRunning((r) => !r)} className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${running ? "bg-warn text-on-accent" : "bg-emerald-ohm text-on-accent"}`}>
                {running ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />} {running ? "Pause" : "Run"}
              </button>
              <button onClick={() => { setRunning(false); setDoc((d) => ({ ...d })); }} className="inline-flex items-center gap-1 rounded-lg bg-navy-800 px-3 py-1.5 text-xs text-muted" aria-label="Reset transient">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
              </button>
              <span className="ml-auto font-mono text-xs text-cyan-ohm">t = {formatSI(simTime, "s")}</span>
            </div>
            <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Simulation speed" className="mt-2 w-full rounded-lg border border-line bg-navy-950 px-2 py-1 text-xs">
              {SPEEDS.map((s) => <option key={s.value} value={s.value}>Speed: {s.label}</option>)}
            </select>
            <div className="mt-2">
              <Plot
                series={[{ points: scope.length ? scope : [[0, 0]], color: "#8dff9a", label: "CH1 (probes)" }]}
                xLabel="time"
                yLabel="V"
                height={180}
                xDomain={[Math.max(0, simTime - speed * 10), Math.max(simTime, speed * 10)]}
                yDomain={[Math.min(0, ...scope.map((p) => p[1])), Math.max(doc.supplyVoltage, 1, ...scope.map((p) => p[1]))]}
                formatX={(v) => formatSI(v, "s", 2)}
                formatY={(v) => v.toFixed(1)}
              />
            </div>
            <p className="text-xs text-muted">Backward-Euler time stepping of the capacitor companion model.</p>
          </Instrument>
        )}

        {selected && (
          <Instrument title={`${selected.id} · ${PART_LABEL[selected.type]}`}>
            {selected.type === "resistor" && (
              <ResistanceEditor value={selected.props.resistance ?? 1000} onChange={(v) => setProp(selected.id, { resistance: v })} />
            )}
            {selected.type === "capacitor" && (
              <label className="block text-xs text-muted">
                Capacitance
                <select value={selected.props.capacitance} onChange={(e) => setProp(selected.id, { capacitance: Number(e.target.value) })} className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-2 py-1.5 text-sm text-ink">
                  {[1e-6, 10e-6, 47e-6, 100e-6, 220e-6, 470e-6, 1000e-6].map((c) => <option key={c} value={c}>{formatSI(c, "F")}</option>)}
                </select>
              </label>
            )}
            {selected.type === "led" && (
              <label className="block text-xs text-muted">
                Colour
                <select value={selected.props.color} onChange={(e) => setProp(selected.id, { color: e.target.value })} className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-2 py-1.5 text-sm text-ink">
                  {LED_COLORS.map((c) => <option key={c.key} value={c.key}>{c.label} (V_F ≈ {c.vf} V)</option>)}
                </select>
              </label>
            )}
            {selected.type === "switch" && (
              <button onClick={() => setProp(selected.id, { closed: !selected.props.closed })} className={`w-full rounded-lg py-2 text-sm font-bold ${selected.props.closed ? "bg-emerald-ohm text-on-accent" : "bg-navy-800 text-ink"}`}>
                {selected.props.closed ? "Pressed: click to release" : "Released: click to press"}
              </button>
            )}
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-xs">
              <div className="rounded-lg bg-navy-950 p-2"><dt className="text-muted">I</dt><dd className="text-emerald-ohm">{selResult ? formatSI(selResult.current, "A") : "—"}</dd></div>
              <div className="rounded-lg bg-navy-950 p-2"><dt className="text-muted">{selected.type === "npn" ? "V_CE" : "V"}</dt><dd className="text-cyan-ohm">{selResult ? formatSI(selResult.voltage, "V") : "—"}</dd></div>
              <div className="rounded-lg bg-navy-950 p-2"><dt className="text-muted">P</dt><dd>{selResult ? formatSI(selResult.power, "W") : "—"}</dd></div>
            </dl>
            {selected.type === "npn" && selResult?.extra && <p className="mt-2 font-mono text-xs text-muted">I_B = {formatSI(selResult.extra.ib, "A")} · V_BE = {formatSI(selResult.extra.vbe, "V")}</p>}
            <p className="mt-2 text-xs text-muted">Legs: {selected.pins.map((h, i) => `${PIN_NAMES[selected.type][i]} → ${h}`).join(", ")}</p>
            <button onClick={() => removePart(selected.id)} className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-lg border border-danger/40 py-1.5 text-xs text-danger hover:bg-danger/10">
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove {selected.id}
            </button>
          </Instrument>
        )}

        <Instrument title="Parts on the board">
          {doc.parts.length === 0 ? (
            <p className="text-xs text-muted">Empty board. Pick a tool and click holes to place parts, or load an example.</p>
          ) : (
            <ul className="max-h-48 space-y-1 overflow-auto text-xs">
              {doc.parts.map((p) => (
                <li key={p.id}>
                  <button onClick={() => setSelectedId(p.id)} className={`flex w-full justify-between rounded px-2 py-1 text-left ${selectedId === p.id ? "bg-cyan-ohm/10 text-cyan-ohm" : "text-ink hover:bg-navy-800"}`}>
                    <span>{p.id} · {PART_LABEL[p.type]}{p.type === "resistor" ? ` ${formatSI(p.props.resistance ?? 0, "Ω")}` : ""}</span>
                    <span className="font-mono text-muted">{result?.ok && result.elements[p.id] ? formatSI(result.elements[p.id].current, "A", 2) : ""}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Instrument>
      </aside>

      {showLibrary && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="My circuits">
          <div className="card w-full max-w-lg p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-heading">My circuits</h2>
              <button onClick={() => setShowLibrary(false)} aria-label="Close"><X className="h-5 w-5 text-muted" /></button>
            </div>
            {library.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No saved circuits yet. Press Save to keep your work{user ? " in your account" : " in this browser (sign in to sync across devices)"}.</p>
            ) : (
              <ul className="mt-4 max-h-80 space-y-2 overflow-auto">
                {library.map((c) => (
                  <li key={c.id} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm">
                    <span className="flex-1">
                      <span className="block text-ink">{c.name}</span>
                      <span className="text-xs text-muted">{c.cloud ? "Account" : "This browser"} · {new Date(c.updatedAt).toLocaleString()}</span>
                    </span>
                    <button onClick={() => { setDoc(c.doc); setSavedId(c.cloud ? undefined : c.id); setShowLibrary(false); }} className="rounded-lg bg-cyan-ohm px-2.5 py-1 text-xs font-semibold text-on-accent">Load</button>
                    {!c.cloud && (
                      <button onClick={() => { deleteLocalCircuit(c.id); setLibrary((l) => l.filter((x) => x.id !== c.id)); }} aria-label={`Delete ${c.name}`} className="text-danger"><Trash2 className="h-4 w-4" /></button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function IconBtn({ onClick, label, text, children }: { onClick: () => void; label: string; text?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-navy-950 px-2.5 text-sm text-ink hover:border-cyan-ohm hover:text-cyan-ohm">
      {children}
      {text}
    </button>
  );
}

function Instrument({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 text-xs font-semibold text-muted">{title}</h2>
      {children}
    </section>
  );
}

function ResistanceEditor({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [text, setText] = useState(formatSI(value, "").trim());
  const [err, setErr] = useState(false);
  const options = useMemo(() => e12Range(10, 1_000_000), []);
  return (
    <div className="space-y-2">
      <label className="block text-xs text-muted">
        Standard E12 value
        <select value={options.includes(value) ? value : ""} onChange={(e) => { onChange(Number(e.target.value)); setText(formatSI(Number(e.target.value), "").trim()); }} className="mt-1 w-full rounded-lg border border-line bg-navy-950 px-2 py-1.5 text-sm text-ink">
          {!options.includes(value) && <option value="">Custom: {formatSI(value, "Ω")}</option>}
          {options.map((o) => <option key={o} value={o}>{formatSI(o, "Ω")}</option>)}
        </select>
      </label>
      <label className="block text-xs text-muted">
        Or type a value (e.g. 330, 4.7k, 1M)
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const v = parseSI(e.target.value);
            setErr(v === null || v < 1 || v > 1e7);
            if (v !== null && v >= 1 && v <= 1e7) onChange(v);
          }}
          className={`mt-1 w-full rounded-lg border bg-navy-950 px-2 py-1.5 font-mono text-sm ${err ? "border-danger" : "border-line"}`}
        />
      </label>
    </div>
  );
}
