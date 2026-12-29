import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/primitives";
import { LearnPaths } from "./LearnPaths";

export const metadata: Metadata = { title: "Learn", description: "Structured electronics learning paths with interactive lessons and knowledge checks." };

export default function LearnPage() {
  return (
    <>
      <PageHeader
        title="Learn electronics, step by step"
        description="Each lesson has a short explanation, a live experiment and a quick check. Your progress is saved as you go."
      />
      <Container className="py-10">
        <LearnPaths />
      </Container>
    </>
  );
}
