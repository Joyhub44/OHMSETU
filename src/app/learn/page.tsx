import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/primitives";
import { LearnPaths } from "./LearnPaths";

export const metadata: Metadata = { title: "Learn", description: "Structured electronics learning paths with interactive lessons and knowledge checks." };

export default function LearnPage() {
  return (
    <>
      <PageHeader
        eyebrow="Learning paths"
        title={<>Discover → Understand → <span className="text-gradient">Experiment</span> → Build</>}
        description="Every lesson pairs a visual explanation with a live experiment and a knowledge check. Progress and XP are saved automatically."
      />
      <Container className="py-10">
        <LearnPaths />
      </Container>
    </>
  );
}
