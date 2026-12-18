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
        eyebrow="OHMSETU Play"
        title={<>Play to <span className="text-gradient">master</span> electronics</>}
        description="Five games, each built around a real engineering skill. Earn XP, beat your personal bests, keep your streak alive and take on a new daily challenge every day."
      />
      <Container className="py-10">
        <PlayHub />
      </Container>
    </>
  );
}
