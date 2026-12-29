import Link from "next/link";
import { KITS, kitItems, kitPath, type Kit } from "@/data/kits";
import { KIT_IMAGE_NOTE, KitImage } from "@/components/kits/KitImage";
import { Badge } from "@/components/ui/primitives";

/** Level colours, matching the printed kit boxes. */
export const KIT_COLOR: Record<string, string> = {
  beginner: "var(--color-emerald-ohm)",
  intermediate: "var(--color-cyan-ohm)",
  advanced: "var(--color-violet-ohm)",
  professional: "var(--color-amber-ohm)",
};

/** A price only when the kit really is on sale. */
export function KitPrice({ kit }: { kit: Kit }) {
  if (!kit.offer) return <Badge tone="warn">Not on sale yet</Badge>;
  return <span className="text-lg font-semibold text-heading">₹{kit.offer.priceInr.toLocaleString("en-IN")}</span>;
}

export function KitLevel({ kit }: { kit: Kit }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink">
      <span className="h-3 w-3 rounded-sm" style={{ background: KIT_COLOR[kit.slug] }} aria-hidden />
      {kitPath(kit).level}
    </span>
  );
}

export function KitCards() {
  return (
    <>
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {KITS.map((k) => (
        <li key={k.slug} className="card card-hover relative flex flex-col overflow-hidden">
          <KitImage kit={k} sizes="(min-width: 1280px) 300px, (min-width: 640px) 50vw, 100vw" className="border-b border-line" />
          <div className="flex flex-1 flex-col p-5">
            <KitLevel kit={k} />
            <h3 className="font-display mt-2 text-2xl font-semibold leading-tight text-heading">
              <Link href={`/kits/${k.slug}`} className="after:absolute after:inset-0">{k.name}</Link>
            </h3>
            <p className="mt-2 flex-1 text-sm text-muted">{k.summary}</p>
            <p className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4 text-sm">
              <span className="text-ink">{kitItems(k).length} types of part</span>
              <KitPrice kit={k} />
            </p>
          </div>
        </li>
      ))}
    </ul>
    <p className="mt-5 max-w-3xl text-sm text-muted">{KIT_IMAGE_NOTE}</p>
    </>
  );
}
