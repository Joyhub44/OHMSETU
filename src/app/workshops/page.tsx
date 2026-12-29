import type { Metadata } from "next";
import { WorkshopCards } from "@/components/workshops/WorkshopCards";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Workshops", description: "Upcoming OHMSETU electronics workshops for schools and colleges." };

export default function WorkshopsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Upcoming workshops"
        title={<>Hands-on electronics, <span className="text-gradient">at your school or college</span>.</>}
        description="We are preparing workshops for schools and colleges. Topics may still change, and each date appears here once it is confirmed."
      />
      <Container className="py-10">
        <h2 className="sr-only">Workshops</h2>
        <WorkshopCards />
      </Container>
    </>
  );
}
