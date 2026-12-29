import type { Metadata } from "next";
import { KITS } from "@/data/kits";
import { KitCards } from "@/components/kits/KitCards";
import { KitFinder } from "@/components/kits/KitFinder";
import { Container, PageHeader } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Kits", description: "Electronics kits for every OHMSETU level, from first LED to professional design practice.", openGraph: { images: ["/kits/all-kits.webp"] } };

export default function KitsPage() {
  return (
    <>
      <PageHeader title="A kit for every level" description="Each kit holds the parts for one learning path and adds to the kit before it, so nothing you already own is wasted." />
      <Container className="space-y-12 py-10 sm:py-14">
        <section>
          <h2 className="sr-only">All kits</h2>
          <KitCards />
          {KITS.some((k) => !k.offer) && (
            <p className="mt-2 max-w-3xl text-sm text-muted">
              Kits marked &ldquo;Not on sale yet&rdquo; have no price because none has been set, and their contents may still change. You can open any kit, see every part and copy the list to buy the parts yourself.
            </p>
          )}
        </section>
        <KitFinder />
      </Container>
    </>
  );
}
