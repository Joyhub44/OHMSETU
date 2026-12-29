import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ComponentDiscovery } from "@/components/home/ComponentDiscovery";
import { GoalFinder } from "@/components/home/GoalFinder";
import { HeroCircuit } from "@/components/home/HeroCircuit";
import { KitCards } from "@/components/kits/KitCards";
import { TaranggLink } from "@/components/layout/TaranggLink";
import { JourneyTrack } from "@/components/services/ServiceVisuals";
import { ButtonLink, Container, SectionTitle } from "@/components/ui/primitives";
import { COMPONENTS } from "@/data/components";
import { LEARNING_PATHS } from "@/data/lessons";
import { PROJECTS, projectCost } from "@/data/projects";
import { UPDATES, UPDATE_STATUS, formatUpdateDate } from "@/data/updates";
import { GAMES } from "@/lib/games/catalog";

function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`py-16 sm:py-20 ${className}`}>
      <Container>{children}</Container>
    </section>
  );
}

export default function Home() {
  const [beginner, ...later] = LEARNING_PATHS;

  return (
    <>
      <section className="slab overflow-hidden">
        <Container className="grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div>
            <h1 className="font-display text-5xl font-semibold leading-[1.02] text-heading sm:text-6xl xl:text-7xl">Where curiosity becomes creation.</h1>
            <p className="mt-5 max-w-lg text-lg">Learn electronics from the first LED to a finished product. Try every idea in the browser, then build it with real parts.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/learn">Start learning free</ButtonLink>
              <ButtonLink href="/lab" variant="secondary">
                Open the Virtual Lab
              </ButtonLink>
            </div>
            <p className="mt-6 text-sm">No account needed. Made in India, built for the world.</p>
          </div>
          <HeroCircuit />
        </Container>
      </section>

      <Section>
        <SectionTitle title="What would you like to do?" description="Pick the line that fits you best and follow the three steps." />
        <div className="mt-8">
          <GoalFinder />
        </div>
      </Section>

      <Section className="border-t border-line">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionTitle title="Learn in the right order" description="Seven short lessons take you from what current is to switching a load with a transistor. Each has a live experiment and a quick check." />
            <ButtonLink href="/learn" className="mt-6">
              See all lessons
            </ButtonLink>
            <p className="mt-6 text-sm text-muted">In development: {later.map((p) => p.title).join(", ")}.</p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {beginner.lessons.map((l) => (
              <li key={l.id}>
                <Link href={`/learn/${l.id}`} className="group flex items-baseline gap-4 py-3">
                  <span className="w-5 shrink-0 font-mono text-sm text-muted">{l.order}</span>
                  <span className="flex-1 font-medium text-heading group-hover:underline">{l.title}</span>
                  <span className="shrink-0 text-sm text-muted">{l.minutes} min</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="border-y border-line bg-navy-850">
        <SectionTitle title="Get to know the parts" description="Choose a symbol to see what the component does." href="/components" linkLabel={`Browse all ${COMPONENTS.length} components`} />
        <div className="mt-8">
          <ComponentDiscovery />
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <Link href="/lab?preset=led-basic" className="block overflow-hidden rounded-lg border border-line">
            <Image src="/home/virtual-lab.webp" alt="The OHMSETU Virtual Lab: a breadboard with a resistor and a lit LED, wired to a 5 volt supply" width={1600} height={903} sizes="(min-width: 1024px) 700px, 100vw" className="h-auto w-full" />
          </Link>
          <div>
            <SectionTitle title="A breadboard you cannot break" description="Place parts, wire them up and measure. The lab solves your circuit and warns you when a real part would overheat." />
            <ul className="mt-5 list-disc space-y-1.5 pl-5 text-ink">
              <li>Multimeter for voltage and current</li>
              <li>Oscilloscope for charging and timing</li>
              <li>Ready-made circuits to start from</li>
              <li>Save your work or share it with a link</li>
            </ul>
            <ButtonLink href="/lab" className="mt-7">
              Open the Virtual Lab
            </ButtonLink>
          </div>
        </div>
      </Section>

      <Section className="border-t border-line">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <SectionTitle title="Build something real" href="/projects" linkLabel="All projects" />
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {PROJECTS.map((p) => {
                const [lo, hi] = projectCost(p);
                return (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_auto]">
                      <span className="text-lg font-medium text-heading group-hover:underline">{p.title}</span>
                      <span className="text-sm text-muted sm:text-right">{p.difficulty}, {p.duration}</span>
                      <span className="text-sm text-muted">{p.summary}</span>
                      <span className="whitespace-nowrap text-sm text-ink sm:text-right">about ₹{lo} to ₹{hi}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <SectionTitle title="Practise with games" href="/play" linkLabel="All games" />
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {GAMES.map((g) => (
                <li key={g.id}>
                  <Link href={`/play/${g.id}`} className="group block py-4">
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="font-medium text-heading group-hover:underline">{g.title}</span>
                      <span className="shrink-0 text-sm text-muted">{g.minutes} min</span>
                    </span>
                    <span className="block text-sm text-muted">{g.tagline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section className="border-t border-line bg-navy-850">
        <SectionTitle title="A kit for every level" description="Each kit adds to the one before it, so nothing you own is wasted." href="/kits" linkLabel="See all kits" />
        <div className="mt-8">
          <KitCards />
        </div>
      </Section>

      <Section className="slab">
        <SectionTitle title="From a real problem to a working solution" description="Get help with a college project or a new device: the whole journey, or one step of it." />
        <div className="mt-10">
          <JourneyTrack />
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/services">See all services</ButtonLink>
          <ButtonLink href="/workshops" variant="secondary">
            School and college workshops
          </ButtonLink>
        </div>
      </Section>

      <Section>
        <SectionTitle title="New hardware" description="Recent boards, chips and sensors, each with its date and source." href="/updates" linkLabel="All hardware updates" />
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {UPDATES.slice(0, 4).map((u) => (
            <li key={u.id}>
              <Link href={`/updates#${u.id}`} className="group grid gap-x-8 gap-y-1 py-4 md:grid-cols-[8rem_1fr_auto]">
                <time dateTime={u.date} className="text-sm text-muted md:pt-1">
                  {formatUpdateDate(u.date)}
                </time>
                <span>
                  <span className="block text-lg font-medium text-heading group-hover:underline">{u.title}</span>
                  <span className="block text-sm text-muted">{u.summary}</span>
                </span>
                <span className="text-sm text-ink md:pt-1">{UPDATE_STATUS[u.status].label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <TaranggLink />
          <p className="text-sm text-muted">Tarangg is the YouTube channel behind OHMSETU.</p>
        </div>
      </Section>
    </>
  );
}
