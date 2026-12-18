import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Container, PageHeader, SectionTitle } from "@/components/ui/primitives";
import { GLOSSARY, SAFETY_RULES, SI_PREFIXES } from "@/data/knowledge";
import { BAND_COLORS, E12, E24 } from "@/lib/resistor";
import { Calculators } from "./Calculators";

export const metadata: Metadata = {
  title: "Knowledge Hub",
  description: "Electronics calculators, reference tables, glossary and safety guide.",
};

export default function KnowledgePage() {
  return (
    <>
      <PageHeader eyebrow="Knowledge Hub" title="Calculators, references and a glossary" description="Quick tools and trustworthy references for everyday electronics work. Every calculator shows its formula." />
      <Container className="space-y-16 py-10">
        <section id="calculators">
          <SectionTitle eyebrow="Calculators" title="Design calculators" />
          <div className="mt-6">
            <Calculators />
          </div>
        </section>

        <section id="reference" className="grid gap-6 lg:grid-cols-3">
          <div className="card p-5 lg:col-span-2">
            <h2 className="font-semibold text-heading">Resistor colour code (IEC 60062)</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-1 font-normal">Colour</th>
                    <th className="py-1 font-normal">Digit</th>
                    <th className="py-1 font-normal">Multiplier</th>
                    <th className="py-1 font-normal">Tolerance</th>
                  </tr>
                </thead>
                <tbody>
                  {BAND_COLORS.map((c) => (
                    <tr key={c.name} className="border-t border-line/60">
                      <td className="py-1.5">
                        <span className="mr-2 inline-block h-3 w-6 rounded-sm align-middle" style={{ background: c.hex }} />
                        <span className="text-ink">{c.name}</span>
                      </td>
                      <td className="font-mono text-ink">{c.digit ?? "—"}</td>
                      <td className="font-mono text-ink">×{c.multiplier}</td>
                      <td className="font-mono text-ink">{c.tolerance !== null ? `±${c.tolerance}%` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="space-y-6">
            <div className="card p-5">
              <h2 className="font-semibold text-heading">SI prefixes</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {SI_PREFIXES.map((p) => (
                  <li key={p.prefix} className="flex justify-between">
                    <span className="text-ink">
                      {p.prefix} ({p.symbol})
                    </span>
                    <span className="font-mono text-muted">{p.factor}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-5">
              <h2 className="font-semibold text-heading">Preferred values (IEC 60063)</h2>
              <p className="mt-2 text-xs text-muted">E12 (±10%)</p>
              <p className="font-mono text-sm text-ink">{E12.map((v) => v.toFixed(1)).join(" ")}</p>
              <p className="mt-2 text-xs text-muted">E24 (±5%)</p>
              <p className="font-mono text-sm text-ink">{E24.map((v) => v.toFixed(1)).join(" ")}</p>
            </div>
          </div>
        </section>

        <section id="safety" className="card border-warn/40 p-6">
          <h2 className="flex items-center gap-2 font-semibold text-warn">
            <ShieldAlert className="h-5 w-5" /> Safety first
          </h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
            {SAFETY_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section id="glossary">
          <SectionTitle eyebrow="Glossary" title="Key terms" />
          <dl className="mt-6 grid gap-4 md:grid-cols-2">
            {GLOSSARY.map((g) => (
              <div key={g.term} id={g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")} className="card p-4">
                <dt className="font-semibold text-heading">{g.term}</dt>
                <dd className="mt-1 text-sm text-muted">
                  {g.definition}{" "}
                  {g.link && (
                    <Link href={g.link} className="text-cyan-ohm hover:underline">
                      Learn more
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Container>
    </>
  );
}
