import type { Metadata } from "next";
import { Container, PageHeader } from "@/components/ui/primitives";
import { PlayHub } from "./PlayHub";

export const metadata: Metadata = {
  title: "OHMSETU Play",
  description: "Electronics games that train real skills: troubleshooting, resistor networks, logic, colour codes and schematic symbols.",
};

export default function PlayPage() {
  return (
    <>
      <PageHeader
        title="Games that train real skills"
        description="Find faults, hit target values, solve logic and read colour codes. There is a new daily challenge every day."
      />
      <Container className="py-10">
        <PlayHub />
      </Container>
    </>
  );
}
