import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Hammer, ShoppingCart } from "lucide-react";
import { KITS, getKit, kitPartsList, kitPath } from "@/data/kits";
import { getProject } from "@/data/projects";
import { CopyPartsList } from "@/components/kits/CopyPartsList";
import { KitPrice } from "@/components/kits/KitCards";
import { Badge, Container } from "@/components/ui/primitives";

export function generateStaticParams() {
  return KITS.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const k = getKit(slug);
  return k ? { title: k.name, description: k.summary } : {};
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-heading">{children}</h2>;

export default async function KitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const kit = getKit(slug);
  if (!kit) notFound();
  const path = kitPath(kit);
  const next = KITS[KITS.indexOf(kit) + 1];
  const projects = kit.projects.flatMap((s) => getProject(s) ?? []);

  return (
    <article>
      <section className="border-b border-line/60 bg-circuit">
        <Container className="py-12">
          <nav className="text-xs text-muted" aria-label="Breadcrumb"><Link href="/kits" className="hover:text-cyan-ohm">Kits</Link> / {path.level}</nav>
          <div className="mt-4"><Badge tone={path.level === "Beginner" ? "emerald" : "cyan"}>{path.level}</Badge></div>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold text-heading sm:text-5xl">{kit.name}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{kit.summary}</p>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <aside className="lg:order-2" aria-label="Buy this kit">
          <div className="card space-y-4 p-6 lg:sticky lg:top-24">
            <KitPrice kit={kit} />
            {kit.offer ? (
              <>
                <p className="text-sm text-muted">Sold by {kit.offer.seller}.</p>
                <a href={kit.offer.url} target="_blank" rel="noopener noreferrer" className="btn-gradient flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
                  <ShoppingCart className="h-4 w-4" aria-hidden /> Buy this kit
                </a>
              </>
            ) : (
              <p className="text-sm text-muted">You can&apos;t order this kit yet, and its contents may still change. To start now, copy the list and buy the parts yourself.</p>
            )}
            <CopyPartsList text={kitPartsList(kit)} />
          </div>
        </aside>

        <div className="min-w-0 space-y-12">
          <section>
            <H2>What&apos;s inside</H2>
            {kit.groups.map((g) => (
              <div key={g.title} className="mt-6">
                <h3 className="font-semibold text-heading">{g.title}</h3>
                <ul className="mt-2 divide-y divide-line/60 rounded-xl border border-line">
                  {g.items.map((i) => (
                    <li key={i.item} className="flex gap-4 px-4 py-3 text-sm">
                      <span className="w-12 shrink-0 whitespace-nowrap font-mono text-cyan-ohm">{i.qty} ×</span>
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{i.component ? <Link href={`/components/${i.component}`} className="text-cyan-ohm hover:underline">{i.item}</Link> : i.item}</p>
                        <p className="text-muted">{i.spec}</p>
                        <p className="mt-0.5 text-xs text-muted">For: {i.use}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <H2>You will also need</H2>
            <ul className="mt-4 space-y-2 text-sm text-ink">
              {kit.alsoNeeded.map((a) => (
                <li key={a} className="flex gap-2"><ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-cyan-ohm" aria-hidden />{a}</li>
              ))}
            </ul>
          </section>

          <section>
            <H2>What you can do with it</H2>
            {path.status === "available" ? (
              <p className="mt-3 text-sm text-muted">Follow all {path.lessons.length} lessons in <Link href="/learn" className="text-cyan-ohm hover:underline">{path.title}</Link> with real parts.</p>
            ) : (
              <>
                <p className="mt-3 text-sm text-muted">The {path.title} lessons are still in development. The kit is planned around these topics:</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {path.plannedTopics?.map((t) => <li key={t} className="rounded-full border border-line px-3 py-1 text-xs text-muted">{t}</li>)}
                </ul>
              </>
            )}
            {projects.length > 0 && (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {projects.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="card card-hover flex h-full items-start gap-3 p-4">
                      <Hammer className="mt-0.5 h-5 w-5 shrink-0 text-violet-ohm" aria-hidden />
                      <span><span className="block font-semibold text-heading">{p.title}</span><span className="block text-xs text-muted">{p.duration}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {next && (
            <p className="border-t border-line pt-6 text-sm">
              <Link href={`/kits/${next.slug}`} className="text-cyan-ohm hover:underline">Next level: {next.name} →</Link>
            </p>
          )}

          <p className="rounded-xl border border-warn/30 bg-warn/5 p-4 text-sm text-warn">
            Safety: these kits are for low-voltage DC only. Never connect them to mains (230 V AC). Children should build with an adult.
          </p>
        </div>
      </Container>
    </article>
  );
}
