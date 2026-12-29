import type { Metadata } from "next";
import { WorkshopCards } from "@/components/workshops/WorkshopCards";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Workshops", description: "Upcoming OHMSETU electronics workshops for schools and colleges." };

export default function WorkshopsPage() {
  return (
    <>
      <PageHeader
        title="Workshops at your school or college"
        description="We are preparing workshops for schools and colleges. Topics may still change, and each date appears here once it is confirmed."
      />
      <Container className="py-12 sm:py-16">
        <WorkshopCards />
      </Container>
    </>
  );
}
