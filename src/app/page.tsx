import Link from "next/link";
import { AI_MENTOR_ENABLED } from "@/lib/features";
import { ArrowRight, Bot, BookOpen, CircuitBoard, Cpu, FlaskConical, Gamepad2, Hammer, Lightbulb, Sparkles, Users, Zap } from "lucide-react";
import { COMPONENTS } from "@/data/components";
import { CATEGORIES, type CategoryKey } from "@/data/types";
import { PROJECTS } from "@/data/projects";
import { LEARNING_PATHS } from "@/data/lessons";
import { GAMES } from "@/lib/games/catalog";
import { Badge, ButtonLink, Container, SectionTitle } from "@/components/ui/primitives";
import { LogoMark } from "@/components/layout/Logo";
import { HeroCircuit } from "@/components/home/HeroCircuit";
import { ComponentDiscovery } from "@/components/home/ComponentDiscovery";
import { OhmsLawWidget } from "@/components/labs/LessonWidgets";

function Section({ id, children, className = "" }: { id: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`border-b border-line/40 py-16 sm:py-24 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export default function Home() {
  const counts = COMPONENTS.reduce<Record<string, number>>((acc, c) => ((acc[c.category] = (acc[c.category] ?? 0) + 1), acc), {});
  const beginner = LEARNING_PATHS[0];

  return (
    <>
      {/* 1. Hero */}
      <section className="relative overflow-hidden border-b border-line/40 bg-circuit">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/30 via-navy-950/70 to-navy-950" aria-hidden />
        <div className="absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-cyan-ohm/10 blur-3xl" aria-hidden />
        <Container className="relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark size={44} />
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-ohm">Learn · Simulate · Build</p>
            </div>
            <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Where curiosity becomes <span className="text-gradient">creation</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              OHMSETU is the bridge from &ldquo;what is a resistor?&rdquo; to building real, working electronics. Explore components inside and out, simulate circuits on a virtual breadboard, play engineering games and build guided projects.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/learn">
                Start learning free <ArrowRight className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/lab" variant="secondary">
                <FlaskConical className="h-4 w-4" /> Open the Virtual Lab
              </ButtonLink>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span>
                <strong className="text-white">{COMPONENTS.length}</strong> component profiles
              </span>
              <span>
                <strong className="text-white">{beginner.lessons.length}</strong> interactive lessons
              </span>
              <span>
                <strong className="text-white">{GAMES.length}</strong> skill games
              </span>
              <span>
                <strong className="text-white">{PROJECTS.length}</strong> guided projects
              </span>
            </div>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted">
              <span className="inline-flex h-1.5 w-8 overflow-hidden rounded-full" aria-hidden>
                <span className="flex-1 bg-saffron" />
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-india-green" />
              </span>
              Made in India. Built for the world.
            </p>
          </div>
          <HeroCircuit />
        </Container>
      </section>

      {/* 2. Interactive component discovery */}
      <Section id="discover">
        <SectionTitle eyebrow="Discover" title="Tap a part. See what it really does." description="Every component in OHMSETU has a full profile: symbol, package, pinout, internal construction, working principle, datasheet-sourced specs and a hands-on lab." />
        <div className="mt-10">
          <ComponentDiscovery />
        </div>
      </Section>

      {/* 3. How electronics works */}
      <Section id="how">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="How electronics works" title="Three ideas explain almost everything." />
            <ol className="mt-8 space-y-5">
              {[
                { icon: Zap, t: "Voltage pushes", d: "A battery or supply creates an electrical pressure difference, measured in volts." },
                { icon: CircuitBoard, t: "Current flows in a loop", d: "Charge moves only through a closed path. Break the loop and everything stops." },
                { icon: Cpu, t: "Components shape the flow", d: "Resistors limit, capacitors store, diodes steer and transistors switch and amplify." },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-ohm/10 text-cyan-ohm">
                    <s.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold text-white">
                      {i + 1}. {s.t}
                    </p>
                    <p className="text-sm text-muted">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ButtonLink href="/learn/voltage-current-charge" variant="ghost" className="mt-6 px-0">
              Take the first lesson <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <OhmsLawWidget />
        </div>
      </Section>

      {/* 4. Component Universe preview */}
      <Section id="universe">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="Component Universe" title="A living encyclopedia of parts." description="From a humble resistor to an ESP32: datasheet-referenced specs, common mistakes, formulas and interactive experiments." />
          <ButtonLink href="/components" variant="secondary">
            Explore all {COMPONENTS.length} <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(CATEGORIES) as CategoryKey[]).map((k) => (
            <Link key={k} href={`/components?category=${k}`} className="card card-hover p-5">
              <p className="font-semibold text-white">{CATEGORIES[k].label}</p>
              <p className="mt-1 text-sm text-muted">{CATEGORIES[k].description}</p>
              <p className="mt-3 text-xs text-cyan-ohm">{counts[k] ?? 0} profiles</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* 5. Virtual Lab preview */}
      <Section id="lab">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="card order-2 overflow-hidden p-4 lg:order-1">
            <svg viewBox="0 0 400 240" className="w-full" role="img" aria-label="Illustration of the OHMSETU virtual breadboard">
              <rect x="10" y="10" width="380" height="220" rx="12" fill="#f1efe8" />
              <rect x="10" y="10" width="380" height="18" rx="6" fill="#e3dfd3" />
              <line x1="20" y1="16" x2="380" y2="16" stroke="#d7261e" strokeWidth="1.5" />
              <line x1="20" y1="22" x2="380" y2="22" stroke="#1e56d7" strokeWidth="1.5" />
              {Array.from({ length: 5 }, (_, r) =>
                Array.from({ length: 24 }, (_, c) => <rect key={`${r}-${c}`} x={26 + c * 15} y={44 + r * 14} width="5" height="5" fill="#5b5b5b" />),
              )}
              <rect x="10" y="118" width="380" height="8" fill="#e3dfd3" />
              {Array.from({ length: 5 }, (_, r) =>
                Array.from({ length: 24 }, (_, c) => <rect key={`b${r}-${c}`} x={26 + c * 15} y={136 + r * 14} width="5" height="5" fill="#5b5b5b" />),
              )}
              <rect x="80" y="52" width="60" height="12" rx="5" fill="#d9c08f" />
              <rect x="92" y="52" width="5" height="12" fill="#d7261e" />
              <rect x="102" y="52" width="5" height="12" fill="#d7261e" />
              <rect x="112" y="52" width="5" height="12" fill="#7b3f00" />
              <circle cx="200" cy="60" r="12" fill="#ff3b3b" opacity="0.9" />
              <circle cx="200" cy="60" r="26" fill="#ff3b3b" opacity="0.2" />
              <path d="M60 18 C60 40 70 50 80 58" stroke="#d7261e" strokeWidth="3" fill="none" />
              <path d="M220 66 C260 100 280 20 300 24" stroke="#111" strokeWidth="3" fill="none" />
              <rect x="300" y="150" width="80" height="60" rx="6" fill="#0b1634" />
              <text x="340" y="176" textAnchor="middle" fontSize="12" fill="#5eead4" fontFamily="monospace">13.9 mA</text>
              <text x="340" y="194" textAnchor="middle" fontSize="9" fill="#9fb3c8">DMM</text>
            </svg>
            <p className="mt-2 text-center text-[11px] text-muted">Illustration. The real lab is fully interactive.</p>
          </div>
          <div className="order-1 lg:order-2">
            <SectionTitle eyebrow="Virtual Lab" title="A breadboard that answers back." description="Place resistors, LEDs, diodes, zeners, capacitors, switches and NPN transistors on a virtual breadboard. A real nodal-analysis solver computes every voltage and current." />
            <ul className="mt-6 grid gap-2 text-sm text-ink sm:grid-cols-2">
              {["Virtual multimeter (V and A)", "Oscilloscope for RC transients", "Burn-out warnings for LEDs and resistors", "Save, export, import and share circuits", "8 ready-made example circuits", "Export a SPICE netlist"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-ohm" />
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="/lab" className="mt-8">
              <FlaskConical className="h-4 w-4" /> Launch the lab
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* 6. Games */}
      <Section id="play">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="OHMSETU Play" title="Games that build real skills." description="Diagnose faults with a multimeter, hit resistance targets, crack logic puzzles. XP, levels, streaks and a daily challenge keep you coming back." />
          <ButtonLink href="/play" variant="secondary">
            <Gamepad2 className="h-4 w-4" /> All games
          </ButtonLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {GAMES.map((g) => (
            <Link key={g.id} href={`/play/${g.id}`} className="card card-hover flex flex-col p-5">
              <p className="font-semibold text-white">{g.title}</p>
              <p className="mt-1 flex-1 text-sm text-muted">{g.tagline}</p>
              <p className="mt-3 text-xs text-cyan-ohm">{g.skill}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* 7. Project Studio preview */}
      <Section id="studio">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow="Project Studio" title="From idea to working build." description="Every project comes with a bill of materials with Indian price ranges, pin-by-pin connections, the design maths, step-by-step build instructions, code and a troubleshooting guide." />
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/projects">
                <Hammer className="h-4 w-4" /> Browse projects
              </ButtonLink>
              <ButtonLink href={AI_MENTOR_ENABLED ? "/mentor?mode=project" : "/mentor"} variant="secondary">
                <Sparkles className="h-4 w-4" /> {AI_MENTOR_ENABLED ? "Generate a project idea" : "AI project ideas: coming soon"}
              </ButtonLink>
            </div>
          </div>
          <div className="grid gap-3">
            {["Bill of materials with cost", "Connections and design maths", "Build steps and Arduino / ESP32 code", "Expected results and troubleshooting", "Open the circuit in the Virtual Lab"].map((f, i) => (
              <div key={f} className="card flex items-center gap-4 p-4">
                <span className="font-mono text-sm text-cyan-ohm">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-ink">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 8. AI Mentor intro */}
      <Section id="mentor">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle eyebrow={AI_MENTOR_ENABLED ? "AI Mentor" : "AI Mentor · Coming soon"} title="Ask why. Get the maths." description="The OHMSETU mentor, powered by Claude, will explain concepts at your level, help you debug with real measurements and draft project plans, always reminding you to verify with datasheets and simulation." />
            <ButtonLink href="/mentor" className="mt-8" variant={AI_MENTOR_ENABLED ? "primary" : "secondary"}>
              <Bot className="h-4 w-4" /> {AI_MENTOR_ENABLED ? "Ask the mentor" : "See what's coming"}
            </ButtonLink>
          </div>
          <div className="card space-y-3 p-5 text-sm">
            <p className="text-[11px] uppercase tracking-widest text-muted">{AI_MENTOR_ENABLED ? "Example conversation" : "Preview: example conversation"}</p>
            <p className="ml-auto max-w-[85%] rounded-2xl bg-cyan-ohm/10 px-4 py-2 text-ink">What resistor do I need for a red LED on 5 V?</p>
            <div className="max-w-[90%] rounded-2xl bg-navy-800/70 px-4 py-2 text-ink">
              <p>
                Use R = (V<sub>supply</sub> − V<sub>F</sub>) / I. With a typical red V<sub>F</sub> ≈ 2.0 V and a comfortable 10 mA:
              </p>
              <p className="mt-1 font-mono text-cyan-bright">R = (5 − 2.0) / 0.010 = 300 Ω → use 330 Ω (E12)</p>
              <p className="mt-1">That gives about 9 mA. Check V<sub>F</sub> in your LED&apos;s datasheet, then try it in the Virtual Lab.</p>
            </div>
          </div>
        </div>
      </Section>

      {/* 9. Featured maker projects */}
      <Section id="featured">
        <SectionTitle eyebrow="Featured builds" title="Start with something that works." description="Hand-picked from the OHMSETU Project Studio." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PROJECTS.slice(0, 3).map((p) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="card card-hover flex flex-col p-6">
              <div className="flex flex-wrap gap-2">
                <Badge tone="cyan">{p.difficulty}</Badge>
                <Badge tone="muted">{p.duration}</Badge>
              </div>
              <p className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold text-white">{p.title}</p>
              <p className="mt-2 flex-1 text-sm text-muted">{p.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-cyan-ohm">
                View build <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* 10. Learning paths */}
      <Section id="paths">
        <SectionTitle eyebrow="Learning paths" title="A clear road from beginner to professional." />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {LEARNING_PATHS.map((p) => (
            <div key={p.id} className={`card flex flex-col p-5 ${p.status === "available" ? "border-cyan-ohm/40" : ""}`}>
              <div className="flex items-center justify-between">
                <Badge tone={p.status === "available" ? "emerald" : "muted"}>{p.level}</Badge>
                {p.status === "planned" && <span className="text-[11px] text-muted">Coming soon</span>}
              </div>
              <p className="mt-3 font-semibold text-white">{p.title}</p>
              <p className="mt-1 flex-1 text-sm text-muted">{p.description}</p>
              {p.status === "available" ? (
                <ButtonLink href="/learn" variant="ghost" className="mt-4 justify-start px-0">
                  <BookOpen className="h-4 w-4" /> {p.lessons.length} lessons
                </ButtonLink>
              ) : (
                <p className="mt-4 text-xs text-muted">{p.plannedTopics?.length ?? 0} topics planned</p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* 11. Community */}
      <Section id="community">
        <div className="card grid items-center gap-8 p-8 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-ohm">
              <Users className="h-4 w-4" /> Community
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-white">Build together, learn faster.</p>
            <p className="mt-2 max-w-2xl text-muted">
              Project showcases, circuit sharing, discussions and mentoring circles are on the roadmap. Today you can already share any Virtual Lab circuit with a link.
            </p>
          </div>
          <ButtonLink href="/community" variant="secondary">
            See what&apos;s coming
          </ButtonLink>
        </div>
      </Section>

      {/* 12. Join */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-circuit opacity-60" aria-hidden />
        <Container className="relative text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-saffron" aria-hidden />
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold text-white sm:text-5xl">Your first circuit is five minutes away.</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted">Everything works instantly as a guest. Create a free account to sync your progress, saved parts and circuits across devices.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/login?mode=signup">Create free account</ButtonLink>
            <ButtonLink href="/learn" variant="secondary">
              Continue as guest
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
