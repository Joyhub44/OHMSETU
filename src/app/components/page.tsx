import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Container } from "@/components/ui/primitives";
import { ComponentBrowser } from "./ComponentBrowser";
import { COMPONENTS } from "@/data/components";

export const metadata: Metadata = {
  title: "Components",
  description: "Explore electronic components interactively: symbols, pinouts, working principles, datasheet specs and live experiments.",
};

export default function ComponentsPage() {
  return (
    <>
      <PageHeader
        title="Components"
        description={`${COMPONENTS.length} parts explained: what each one does, its pins and ratings, common mistakes, and an experiment to try.`}
      />
      <Container className="py-10">
        <Suspense>
          <ComponentBrowser />
        </Suspense>
      </Container>
    </>
  );
}
