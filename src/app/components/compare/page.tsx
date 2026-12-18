import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getComponent } from "@/data/components";
import { CATEGORIES } from "@/data/types";
import { Container, PageHeader } from "@/components/ui/primitives";
import { SchematicSymbol } from "@/components/visuals/Symbol";

export const metadata: Metadata = { title: "Compare components" };

export default function ComparePage({ searchParams }: { searchParams: Promise<{ items?: string }> }) {
  return (
    <Suspense fallback={<div className="h-64" aria-busy="true" />}>
      <CompareTable searchParams={searchParams} />
    </Suspense>
  );
}

async function CompareTable({ searchParams }: { searchParams: Promise<{ items?: string }> }) {
  const { items = "" } = await searchParams;
  const list = items
    .split(",")
    .map((s) => getComponent(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .slice(0, 3);

  return (
    <>
      <PageHeader eyebrow="Component Universe" title="Side-by-side comparison" description="Compare specifications, strengths and limitations to choose the right part." />
      <Container className="py-10">
        {list.length < 2 ? (
          <p className="text-muted">
            Choose two or three components using the compare button on the <Link href="/components" className="text-cyan-ohm">Component Universe</Link>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr>
                  <th className="w-40" />
                  {list.map((c) => (
                    <th key={c.slug} className="p-3 align-bottom">
                      <SchematicSymbol kind={c.symbol} className="h-10 w-20 text-cyan-ohm" />
                      <Link href={`/components/${c.slug}`} className="mt-2 block font-[family-name:var(--font-display)] text-base font-semibold text-heading hover:text-cyan-ohm">
                        {c.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="align-top">
                <Row label="Category" cells={list.map((c) => CATEGORIES[c.category].label)} />
                <Row label="In one line" cells={list.map((c) => c.tagline)} />
                <Row label="Package" cells={list.map((c) => c.package.description)} />
                <Row label="Key specs" cells={list.map((c) => c.specs.slice(0, 4).map((s) => `${s.parameter}: ${s.value}`).join("\n"))} mono />
                <Row label="Advantages" cells={list.map((c) => c.advantages.join("\n"))} />
                <Row label="Limitations" cells={list.map((c) => c.limitations.join("\n"))} />
                <Row label="Typical uses" cells={list.map((c) => c.applications.slice(0, 3).join("\n"))} />
              </tbody>
            </table>
          </div>
        )}
      </Container>
    </>
  );
}

function Row({ label, cells, mono }: { label: string; cells: string[]; mono?: boolean }) {
  return (
    <tr className="border-t border-line/60">
      <th scope="row" className="p-3 text-xs font-medium uppercase tracking-wider text-muted">{label}</th>
      {cells.map((c, i) => (
        <td key={i} className={`whitespace-pre-line p-3 ${mono ? "font-mono text-xs text-cyan-bright" : "text-ink"}`}>{c}</td>
      ))}
    </tr>
  );
}
