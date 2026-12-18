import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, PageHeader } from "@/components/ui/primitives";
import { Dashboard } from "./Dashboard";

export const metadata: Metadata = { title: "Dashboard", description: "Your OHMSETU progress, achievements, saved components and circuits." };

export default function DashboardPage() {
  return (
    <>
      <PageHeader eyebrow="Dashboard" title="Your workbench" description="Progress, achievements, saved parts and circuits, all in one place." />
      <Container className="py-10">
        <Suspense fallback={<div className="card h-64 animate-pulse" aria-busy="true" />}>
          <Dashboard />
        </Suspense>
      </Container>
    </>
  );
}
