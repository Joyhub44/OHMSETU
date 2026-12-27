import type { Metadata } from "next";
import { KITS } from "@/data/kits";
import { KitCards } from "@/components/kits/KitCards";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Kits", description: "Electronics kits for every OHMSETU level, from first LED to professional design practice." };

export default function KitsPage() {
  return (
    <>
      <PageHeader
        eyebrow="OHMSETU Kits"
        title={<>One box for <span className="text-gradient">every level</span>.</>}
        description="Each kit holds the parts for one learning path. Start with Foundations and add the next kit when you are ready: nothing you already own is wasted."
      />
      <Container className="py-10">
        <h2 className="sr-only">All kits</h2>
        <KitCards />
        {KITS.some((k) => !k.offer) && (
          <p className="mt-8 rounded-xl border border-line bg-navy-900/60 p-4 text-sm text-muted">
            Kits marked &ldquo;Not on sale yet&rdquo; have no price because none has been set, and their contents may still change. You can open any kit, see every part and copy the list to buy the parts yourself.
          </p>
        )}
      </Container>
    </>
  );
}
