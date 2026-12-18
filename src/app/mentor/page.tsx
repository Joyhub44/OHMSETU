import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/primitives";
import { MentorChat } from "./MentorChat";
import type { MentorMode } from "@/lib/mentor/prompt";

export const metadata: Metadata = {
  title: "AI Mentor",
  description: "Ask the OHMSETU AI Mentor about any electronics concept, generate a project draft, or debug a circuit.",
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

type SP = Promise<Record<string, string | string[] | undefined>>;

async function MentorFromParams({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const modeParam = one(sp.mode);
  const mode: MentorMode = modeParam === "project" || modeParam === "debug" ? modeParam : "mentor";
  return <MentorChat initialMode={mode} topic={one(sp.topic)?.slice(0, 300)} component={one(sp.component)} lesson={one(sp.lesson)} project={one(sp.project)} />;
}

export default function MentorPage({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <PageHeader
        eyebrow="AI Mentor"
        title={
          <>
            Your electronics <span className="text-gradient">mentor</span>, any time
          </>
        }
        description="Powered by Claude. Ask why, not just what. The mentor explains, shows the maths, flags safety and points you to the Virtual Lab to try things yourself."
      />
      <Container className="py-8">
        <Suspense fallback={<div className="card h-[560px] animate-pulse" aria-busy="true" />}>
          <MentorFromParams searchParams={searchParams} />
        </Suspense>
      </Container>
    </>
  );
}
