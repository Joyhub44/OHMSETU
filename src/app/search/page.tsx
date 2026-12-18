import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Badge, Container, PageHeader } from "@/components/ui/primitives";
import { siteSearch } from "@/lib/search";

export const metadata: Metadata = { title: "Search", description: "Search components, lessons, projects, games and the glossary." };

type SP = Promise<Record<string, string | string[] | undefined>>;

export default function SearchPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="h-64" aria-busy="true" />}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  const hits = siteSearch(q);
  return (
    <>
      <PageHeader eyebrow="Search" title={q ? <>Results for &ldquo;{q.slice(0, 100)}&rdquo;</> : "Search OHMSETU"}>
        <form action="/search" className="flex max-w-xl gap-2" role="search">
          <label htmlFor="search-q" className="sr-only">
            Search
          </label>
          <input id="search-q" name="q" defaultValue={q} placeholder="Try: LED, 555, voltage divider, ESP32" className="flex-1 rounded-xl border border-line bg-navy-950 px-4 py-2.5 text-ink focus:border-cyan-ohm focus:outline-none" />
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-cyan-ohm px-4 py-2.5 text-sm font-semibold text-navy-950 hover:bg-cyan-bright">
            <Search className="h-4 w-4" /> Search
          </button>
        </form>
      </PageHeader>
      <Container className="py-10">
        {q && <p className="mb-4 text-sm text-muted">{hits.length} result{hits.length === 1 ? "" : "s"}</p>}
        {q && hits.length === 0 && (
          <div className="card p-6 text-sm text-muted">
            Nothing matched. Try a broader word, browse the <Link href="/components" className="text-cyan-ohm hover:underline">Component Universe</Link> or ask the{" "}
            <Link href={`/mentor?topic=${encodeURIComponent(q.slice(0, 100))}`} className="text-cyan-ohm hover:underline">
              AI Mentor
            </Link>
            .
          </div>
        )}
        <ul className="grid gap-3">
          {hits.map((h) => (
            <li key={h.href}>
              <Link href={h.href} className="card card-hover block p-4">
                <div className="flex items-center gap-2">
                  <Badge tone={h.type === "Component" ? "cyan" : h.type === "Lesson" ? "emerald" : "muted"}>{h.type}</Badge>
                  <span className="font-semibold text-white">{h.title}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{h.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
