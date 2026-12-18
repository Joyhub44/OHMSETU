import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, Container } from "@/components/ui/primitives";
import { ComponentBrowser } from "./ComponentBrowser";
import { COMPONENTS } from "@/data/components";

export const metadata: Metadata = {
  title: "Component Universe",
  description: "Explore electronic components interactively: symbols, pinouts, working principles, datasheet specs and live experiments.",
};

export default function ComponentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Module A · Component Universe"
        title={<>Don&apos;t just read about components. <span className="text-gradient">Experience them.</span></>}
        description={`${COMPONENTS.length} detailed component profiles, each with an interactive laboratory, pin explorer and datasheet-referenced specifications.`}
      />
      <Container className="py-10">
        <Suspense>
          <ComponentBrowser />
        </Suspense>
      </Container>
    </>
  );
}
