import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { KITS, kitItems, kitPath, type Kit } from "@/data/kits";
import { Badge, chip, type AccentTone } from "@/components/ui/primitives";

const TONES: AccentTone[] = ["emerald", "cyan", "violet", "amber"];

/** A price only when the kit really is on sale. */
export function KitPrice({ kit }: { kit: Kit }) {
  if (!kit.offer) return <Badge tone="warn">Not on sale yet</Badge>;
  return <span className="font-mono text-lg font-semibold text-emerald-ohm">₹{kit.offer.priceInr.toLocaleString("en-IN")}</span>;
}

export function KitCards() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {KITS.map((k, i) => (
        <li key={k.slug} className="card card-hover accent-top relative flex flex-col p-6" style={{ ...chip(TONES[i % TONES.length]), ["--accent" as string]: "var(--chip)" }}>
          <div className="flex items-center justify-between gap-2">
            <span className="icon-chip h-10 w-10 rounded-xl" aria-hidden>
              <Package className="h-5 w-5" />
            </span>
            <KitPrice kit={k} />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--chip)]">{kitPath(k).level}</p>
          <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-heading">
            <Link href={`/kits/${k.slug}`} className="after:absolute after:inset-0">{k.name}</Link>
          </h3>
          <p className="mt-1 text-sm font-medium text-ink">{k.tagline}</p>
          <p className="mt-2 flex-1 text-sm text-muted">{k.summary}</p>
          <p className="mt-4 flex items-center justify-between text-sm">
            <span className="text-muted">{kitItems(k).length} types of part</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--chip)]">See inside <ArrowRight className="h-4 w-4" aria-hidden /></span>
          </p>
        </li>
      ))}
    </ul>
  );
}
