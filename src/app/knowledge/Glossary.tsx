"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { GLOSSARY } from "@/data/knowledge";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const TERMS = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term));

export function Glossary() {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const list = TERMS.filter((g) => `${g.term} ${g.definition}`.toLowerCase().includes(needle));

  // A link to one term must work even while the list is filtered.
  useEffect(() => {
    const clear = () => setQ("");
    window.addEventListener("hashchange", clear);
    return () => window.removeEventListener("hashchange", clear);
  }, []);

  return (
    <div>
      <label className="mt-5 flex max-w-md items-center gap-2 rounded-lg border border-line bg-navy-900 px-3 focus-within:border-cyan-ohm">
        <Search className="h-4 w-4 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter terms, for example PWM" aria-label="Filter the glossary" className="h-11 w-full bg-transparent outline-none placeholder:text-muted" />
      </label>
      <p className="mt-3 text-sm text-muted" aria-live="polite">
        {list.length === 0 ? "No term matches. Try a shorter word." : `${list.length} term${list.length === 1 ? "" : "s"}`}
      </p>
      <dl className="mt-3 grid gap-x-12 md:grid-cols-2">
        {list.map((g) => (
          <div key={g.term} id={slug(g.term)} className="border-t border-line py-4 target:bg-navy-850">
            <dt className="font-medium text-heading">{g.term}</dt>
            <dd className="mt-1 text-muted">
              {g.definition}{" "}
              {g.link && (
                <Link href={g.link} className="link">
                  Learn more<span className="sr-only"> about {g.term}</span>
                </Link>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
