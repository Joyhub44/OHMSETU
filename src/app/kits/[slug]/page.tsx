import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { KITS, getKit, kitPartsList, kitPath } from "@/data/kits";
import { getProject } from "@/data/projects";
import { CopyPartsList } from "@/components/kits/CopyPartsList";
import { KitLevel, KitPrice } from "@/components/kits/KitCards";
import { KIT_IMAGE_NOTE, KitImage } from "@/components/kits/KitImage";
import { Container } from "@/components/ui/primitives";

export function generateStaticParams() {
  return KITS.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const k = getKit(slug);
  return k ? { title: k.name, description: k.summary, openGraph: { images: [`/kits/${k.slug}.webp`] } } : {};
}

const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="font-display text-2xl font-semibold text-heading">{children}</h2>;

export default async function KitPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const kit = getKit(slug);
  if (!kit) notFound();
  const path = kitPath(kit);
  const next = KITS[KITS.indexOf(kit) + 1];
  const projects = kit.projects.flatMap((s) => getProject(s) ?? []);

  return (
    <article>
      <section className="border-b border-line bg-navy-850">
        <Container className="grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          <div>
          <nav className="text-sm text-muted" aria-label="Breadcrumb"><Link href="/kits" className="link">All kits</Link></nav>
          <div className="mt-5"><KitLevel kit={kit} /></div>
          <h1 className="font-display mt-3 max-w-4xl text-4xl font-semibold leading-[1.08] text-heading sm:text-5xl">{kit.name}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">{kit.summary}</p>
          </div>
          <figure>
            <KitImage kit={kit} sizes="(min-width: 1024px) 600px, 100vw" preload className="rounded-xl border border-line" />
            <figcaption className="mt-2 text-xs text-muted">{KIT_IMAGE_NOTE}</figcaption>
          </figure>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <aside className="lg:order-2" aria-label="Buy this kit">
          <div className="card space-y-4 p-6 lg:sticky lg:top-24">
            <KitPrice kit={kit} />
            {kit.offer ? (
              <>
                <p className="text-sm text-muted">Sold by {kit.offer.seller}.</p>
                <a href={kit.offer.url} target="_blank" rel="noopener noreferrer" className="btn-primary flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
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
                      <span className="w-12 shrink-0 whitespace-nowrap font-mono text-heading">{i.qty} ×</span>
                      <div className="min-w-0">
                        <p className="font-medium text-ink">{i.component ? <Link href={`/components/${i.component}`} className="link">{i.item}</Link> : i.item}</p>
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
            <ul className="mt-3 list-disc space-y-1 pl-5 text-ink">
              {kit.alsoNeeded.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>

          <section>
            <H2>What you can do with it</H2>
            {path.status === "available" ? (
              <p className="mt-3 text-sm text-muted">Follow all {path.lessons.length} lessons in <Link href="/learn" className="link">{path.title}</Link> with real parts.</p>
            ) : (
              <>
                <p className="mt-3 text-sm text-muted">The {path.title} lessons are still in development. The kit is planned around these topics:</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-ink">
                  {path.plannedTopics?.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </>
            )}
            {projects.length > 0 && (
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {projects.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/projects/${p.slug}`} className="card card-hover flex h-full items-start gap-3 p-4">
                      <span><span className="block font-semibold text-heading">{p.title}</span><span className="block text-xs text-muted">{p.duration}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {next && (
            <p className="border-t border-line pt-6 text-sm">
              <Link href={`/kits/${next.slug}`} className="link">Next level: {next.name}</Link>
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
