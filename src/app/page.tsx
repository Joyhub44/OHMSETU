import Link from "next/link";
import { AI_MENTOR_ENABLED } from "@/lib/features";
import { ArrowRight, Bot, BookOpen, CircuitBoard, Cpu, FlaskConical, Gamepad2, Hammer, Lightbulb, Microchip, Sparkles, Users, Wrench, Zap } from "lucide-react";

/** Colour rotation so neighbouring cards never share an accent. */
const TONES: AccentTone[] = ["cyan", "violet", "emerald", "pink", "amber", "sky"];
const tone = (i: number) => TONES[i % TONES.length];

const PATHS = [
  { href: "/components", label: "Components", blurb: "Meet every part", icon: Microchip, tone: "sky" },
  { href: "/learn", label: "Learn", blurb: "Bite-size lessons", icon: BookOpen, tone: "cyan" },
  { href: "/lab", label: "Virtual Lab", blurb: "Build & measure", icon: FlaskConical, tone: "emerald" },
  { href: "/play", label: "Play", blurb: "Earn XP in games", icon: Gamepad2, tone: "amber" },
  { href: "/projects", label: "Projects", blurb: "Make real things", icon: Hammer, tone: "violet" },
  { href: "/services", label: "Services", blurb: "Idea to product", icon: Wrench, tone: "pink" },
] as const;
import { UPDATES } from "@/data/updates";
import { COMPONENTS } from "@/data/components";
import { CATEGORIES, type CategoryKey } from "@/data/types";
import { PROJECTS } from "@/data/projects";
import { LEARNING_PATHS } from "@/data/lessons";
import { GAMES } from "@/lib/games/catalog";
import { Badge, ButtonLink, Container, SectionTitle, chip, type AccentTone } from "@/components/ui/primitives";
import { UpdateCard } from "@/components/updates/UpdateCard";
import { TaranggLink } from "@/components/layout/TaranggLink";
import { LogoMark } from "@/components/layout/Logo";
import { HeroCircuit } from "@/components/home/HeroCircuit";
import { ComponentDiscovery } from "@/components/home/ComponentDiscovery";
import { KitCards } from "@/components/kits/KitCards";
import { JourneyTrack, ServiceTiles } from "@/components/services/ServiceVisuals";
import { WorkshopCards } from "@/components/workshops/WorkshopCards";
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
        <div className="glow-blob -top-40 left-1/4 h-[420px] w-[520px] bg-cyan-ohm" aria-hidden />
        <div className="glow-blob -top-24 right-0 h-[360px] w-[420px] bg-violet-ohm" aria-hidden />
        <div className="glow-blob bottom-[-8rem] left-[-6rem] h-[320px] w-[380px] bg-emerald-ohm" aria-hidden />
        <div className="glow-blob bottom-[-6rem] right-1/4 h-[260px] w-[320px] bg-pink-ohm" aria-hidden />
        <Container className="relative grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <LogoMark size={44} />
              <p className="text-xs font-semibold uppercase tracking-[0.3em]">
                <span className="text-cyan-ohm">Learn</span> <span className="text-muted">·</span> <span className="text-violet-ohm">Simulate</span> <span className="text-muted">·</span> <span className="text-emerald-ohm">Build</span>
              </p>
            </div>
            <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight text-heading sm:text-6xl">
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
            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { n: COMPONENTS.length, l: "component profiles", t: "sky" as const },
                { n: beginner.lessons.length, l: "interactive lessons", t: "cyan" as const },
                { n: GAMES.length, l: "skill games", t: "amber" as const },
                { n: PROJECTS.length, l: "guided projects", t: "violet" as const },
              ].map((x) => (
                <div key={x.l} className="icon-chip flex-col items-start rounded-xl px-3 py-2" style={chip(x.t)}>
                  <dt className="sr-only">{x.l}</dt>
                  <dd className="font-[family-name:var(--font-display)] text-2xl font-bold">{x.n}</dd>
                  <dd className="text-xs text-muted">{x.l}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex items-center gap-2 text-xs text-muted">
              <span className="inline-flex h-1.5 w-8 overflow-hidden rounded-full" aria-hidden>
                <span className="flex-1 bg-saffron" />
                <span className="flex-1 bg-flag-white" />
                <span className="flex-1 bg-india-green" />
              </span>
              Made in India. Built for the world.
            </p>
          </div>
          <div className="float-slow">
            <HeroCircuit />
          </div>
        </Container>
      </section>

      {/* 1b. Pick your path */}
      <section aria-label="Explore OHMSETU" className="border-b border-line/40 py-10">
        <Container>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {PATHS.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="card card-hover group flex h-full items-center gap-3 p-4" style={chip(p.tone)}>
                  <span className="icon-chip h-11 w-11 shrink-0 rounded-xl" aria-hidden>
                    <p.icon className="h-5 w-5 transition-transform group-hover:scale-110" />
                  </span>
                  <span>
                    <span className="block font-semibold text-heading">{p.label}</span>
                    <span className="block text-xs text-muted">{p.blurb}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* 2. Interactive component discovery */}
      <Section id="discover">
        <SectionTitle tone="sky" eyebrow="Discover" title="Tap a part. See what it really does." description="Every component in OHMSETU has a full profile: symbol, package, pinout, internal construction, working principle, datasheet-sourced specs and a hands-on lab." />
        <div className="mt-10">
          <ComponentDiscovery />
        </div>
      </Section>

      {/* 3. How electronics works */}
      <Section id="how">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle tone="amber" eyebrow="How electronics works" title="Three ideas explain almost everything." />
            <ol className="mt-8 space-y-5">
              {[
                { icon: Zap, t: "Voltage pushes", d: "A battery or supply creates an electrical pressure difference, measured in volts.", tone: "amber" as const },
                { icon: CircuitBoard, t: "Current flows in a loop", d: "Charge moves only through a closed path. Break the loop and everything stops.", tone: "cyan" as const },
                { icon: Cpu, t: "Components shape the flow", d: "Resistors limit, capacitors store, diodes steer and transistors switch and amplify.", tone: "violet" as const },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="icon-chip h-10 w-10 shrink-0 rounded-xl" style={chip(s.tone)}>
                    <s.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold text-heading">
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
          <SectionTitle tone="violet" eyebrow="Component Universe" title="A living encyclopedia of parts." description="From a humble resistor to an ESP32: datasheet-referenced specs, common mistakes, formulas and interactive experiments." />
          <ButtonLink href="/components" variant="secondary">
            Explore all {COMPONENTS.length} <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(CATEGORIES) as CategoryKey[]).map((k, i) => (
            <Link key={k} href={`/components?category=${k}`} className="card card-hover accent-top p-5" style={{ ...chip(tone(i)), ["--accent" as string]: "var(--chip)" }}>
              <p className="font-semibold text-heading">{CATEGORIES[k].label}</p>
              <p className="mt-1 text-sm text-muted">{CATEGORIES[k].description}</p>
              <p className="icon-chip mt-3 w-fit rounded-full px-2 py-0.5 text-xs font-medium">{counts[k] ?? 0} profiles</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* 4b. Hardware updates */}
      <Section id="updates">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle tone="amber" eyebrow="Hardware updates" title="What's new in boards, chips and sensors." description="Real announcements, each with its date and a link to the source." />
          <ButtonLink href="/updates" variant="secondary">
            See all updates <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {UPDATES.slice(0, 3).map((u) => (
            <UpdateCard key={u.id} update={u} compact />
          ))}
        </ul>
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
            <SectionTitle tone="emerald" eyebrow="Virtual Lab" title="A breadboard that answers back." description="Place resistors, LEDs, diodes, zeners, capacitors, switches and NPN transistors on a virtual breadboard. A real nodal-analysis solver computes every voltage and current." />
            <ul className="mt-6 grid gap-2 text-sm text-ink sm:grid-cols-2">
              {["Virtual multimeter (V and A)", "Oscilloscope for RC transients", "Burn-out warnings for LEDs and resistors", "Save, export, import and share circuits", "8 ready-made example circuits", "Export a SPICE netlist"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-br from-emerald-ohm to-cyan-ohm" />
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
          <SectionTitle tone="pink" eyebrow="OHMSETU Play" title="Games that build real skills." description="Diagnose faults with a multimeter, hit resistance targets, crack logic puzzles. XP, levels, streaks and a daily challenge keep you coming back." />
          <ButtonLink href="/play" variant="secondary">
            <Gamepad2 className="h-4 w-4" /> All games
          </ButtonLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {GAMES.map((g, i) => (
            <Link key={g.id} href={`/play/${g.id}`} className="card card-hover accent-top group flex flex-col p-5" style={{ ...chip(tone(i + 3)), ["--accent" as string]: "var(--chip)" }}>
              <span className="icon-chip mb-3 h-9 w-9 rounded-lg" aria-hidden>
                <Gamepad2 className="h-4 w-4 transition-transform group-hover:rotate-12" />
              </span>
              <p className="font-semibold text-heading">{g.title}</p>
              <p className="mt-1 flex-1 text-sm text-muted">{g.tagline}</p>
              <p className="icon-chip mt-3 w-fit rounded-full px-2 py-0.5 text-xs font-medium">{g.skill}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* 7. Project Studio preview */}
      <Section id="studio">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionTitle tone="violet" eyebrow="Project Studio" title="From idea to working build." description="Every project comes with a bill of materials with Indian price ranges, pin-by-pin connections, the design maths, step-by-step build instructions, code and a troubleshooting guide." />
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
              <div key={f} className="card flex items-center gap-4 p-4" style={chip(tone(i))}>
                <span className="icon-chip h-8 w-8 shrink-0 rounded-lg font-mono text-sm font-bold">{String(i + 1).padStart(2, "0")}</span>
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
            <SectionTitle tone="sky" eyebrow={AI_MENTOR_ENABLED ? "AI Mentor" : "AI Mentor · Coming soon"} title="Ask why. Get the maths." description="The OHMSETU mentor, powered by Claude, will explain concepts at your level, help you debug with real measurements and draft project plans, always reminding you to verify with datasheets and simulation." />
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
        <SectionTitle tone="pink" eyebrow="Featured builds" title="Start with something that works." description="Hand-picked from the OHMSETU Project Studio." />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PROJECTS.slice(0, 3).map((p, i) => (
            <Link key={p.slug} href={`/projects/${p.slug}`} className="card card-hover accent-top flex flex-col p-6" style={{ ...chip(tone(i * 2 + 1)), ["--accent" as string]: "var(--chip)" }}>
              <div className="flex flex-wrap gap-2">
                <Badge tone="cyan">{p.difficulty}</Badge>
                <Badge tone="muted">{p.duration}</Badge>
              </div>
              <p className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold text-heading">{p.title}</p>
              <p className="mt-2 flex-1 text-sm text-muted">{p.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--chip)]">
                View build <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* 9b. Services */}
      <Section id="services">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle tone="cyan" eyebrow="Services" title="Your idea, all the way to a final product." description="Stuck on a college project or planning something new? Get help with the whole journey or a single step." />
          <ButtonLink href="/services" variant="secondary">
            See all services <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="mt-10">
          <JourneyTrack />
        </div>
        <div className="mt-12">
          <ServiceTiles />
        </div>
      </Section>

      {/* 10. Learning paths */}
      <Section id="paths">
        <SectionTitle tone="emerald" eyebrow="Learning paths" title="A clear road from beginner to professional." />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {LEARNING_PATHS.map((p, i) => (
            <div key={p.id} className={`card accent-top flex flex-col p-5 ${p.status === "available" ? "border-cyan-ohm/40" : ""}`} style={{ ...chip(tone(i * 2)), ["--accent" as string]: "var(--chip)" }}>
              <div className="flex items-center justify-between">
                <Badge tone={p.status === "available" ? "emerald" : "muted"}>{p.level}</Badge>
                {p.status === "planned" && <span className="text-[11px] text-muted">Coming soon</span>}
              </div>
              <p className="mt-3 font-semibold text-heading">{p.title}</p>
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

      {/* 10b. Kits */}
      <Section id="kits">
        <SectionTitle tone="amber" eyebrow="Kits" title="A box of parts for every level." description="See exactly what goes in each kit, what it is for and what you can build with it." />
        <div className="mt-10">
          <KitCards />
        </div>
      </Section>

      {/* 10c. Workshops */}
      <Section id="workshops">
        <SectionTitle tone="violet" eyebrow="Upcoming workshops" title="OHMSETU at your school or college." description="Hands-on sessions we are preparing now. Dates will be announced here." />
        <div className="mt-10">
          <WorkshopCards compact />
        </div>
      </Section>

      {/* 11. Community */}
      <Section id="community">
        <div className="card relative isolate grid items-center gap-8 overflow-hidden p-8 lg:grid-cols-[1fr_auto]">
          <div className="glow-blob -right-16 -top-16 -z-10 h-56 w-56 bg-pink-ohm" aria-hidden />
          <div className="glow-blob -bottom-20 left-1/3 -z-10 h-48 w-64 bg-violet-ohm" aria-hidden />
          <div>
            <p className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-pink-ohm">
              <Users className="h-4 w-4" /> Community
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-heading">Build together, learn faster.</p>
            <p className="mt-2 max-w-2xl text-muted">
              Project showcases, circuit sharing, discussions and mentoring circles are on the roadmap. Today you can already share any Virtual Lab circuit with a link.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <TaranggLink />
            <ButtonLink href="/community" variant="secondary">
              See what&apos;s coming
            </ButtonLink>
          </div>
        </div>
      </Section>

      {/* 12. Join */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-circuit opacity-60" aria-hidden />
        <div className="glow-blob left-1/2 top-1/2 h-[340px] w-[640px] -translate-x-1/2 -translate-y-1/2 bg-amber-ohm" aria-hidden />
        <div className="glow-blob left-1/4 top-1/3 h-[260px] w-[360px] bg-cyan-ohm" aria-hidden />
        <Container className="relative text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-saffron" aria-hidden />
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold text-heading sm:text-5xl">
            Your first circuit is <span className="text-gradient">five minutes</span> away.
          </h2>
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
