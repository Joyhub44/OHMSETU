"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import type { SearchHit } from "@/lib/search";

const SHORTCUTS = [
  { href: "/learn", label: "Start the first lesson path" },
  { href: "/lab?preset=led-basic", label: "Open an LED circuit in the Virtual Lab" },
  { href: "/projects", label: "Find a project to build" },
  { href: "/kits", label: "See what is in each kit" },
  { href: "/services", label: "Get help with a project" },
];

const MAX = 8;

/** Search button plus an instant search panel. Opens with a click, "/" or Ctrl/Cmd + K. */
export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  // The search index holds all site content, so it loads only when search is first opened.
  const [search, setSearch] = useState<((q: string) => SearchHit[]) | null>(null);

  const open = () => {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    input.current?.select();
    void import("@/lib/search").then((m) => setSearch(() => m.siteSearch));
  };
  const close = () => dialog.current?.close();

  useEffect(() => dialog.current?.close(), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const query = q.trim();
  const hits = query && search ? search(query) : [];

  /** Arrow keys walk through the results; typing continues from the input. */
  const onArrow = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const links = [...(list.current?.querySelectorAll("a") ?? [])];
    if (links.length === 0) return;
    e.preventDefault();
    const next = links.indexOf(document.activeElement as HTMLAnchorElement) + (e.key === "ArrowDown" ? 1 : -1);
    if (next < 0) input.current?.focus();
    else links[Math.min(next, links.length - 1)].focus();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search OHMSETU"
        className="flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm text-muted hover:text-ink sm:border sm:border-line sm:hover:border-cyan-ohm"
      >
        <Search className="h-[18px] w-[18px]" aria-hidden />
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded border border-line px-1.5 font-mono text-xs xl:inline">/</kbd>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search OHMSETU"
        onClick={(e) => e.target === dialog.current && close()}
        onKeyDown={onArrow}
        className="mx-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] rounded-2xl border border-line bg-navy-900 p-0 text-ink shadow-2xl backdrop:bg-slab-deep/60"
      >
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (!query) return;
            close();
            router.push(`/search?q=${encodeURIComponent(query)}`);
          }}
          className="flex items-center gap-3 border-b border-line px-4"
        >
          <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Try LED, 555, voltage divider or ESP32"
            aria-label="Search for anything on OHMSETU"
            autoComplete="off"
            className="quiet-focus h-14 w-full bg-transparent text-base placeholder:text-muted"
          />
          <button type="button" onClick={close} aria-label="Close search" className="rounded-lg p-2 text-muted hover:text-ink">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          <p className="px-3 pb-1 pt-2 text-sm text-muted" aria-live="polite">
            {!query ? "Popular places to start" : !search ? "Loading search…" : hits.length === 0 ? `Nothing found for “${query}”. Try a shorter word.` : `${hits.length} result${hits.length === 1 ? "" : "s"}`}
          </p>
          <ul ref={list}>
            {!query &&
              SHORTCUTS.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} onClick={close} className="block rounded-lg px-3 py-2.5 hover:bg-navy-800 focus:bg-navy-800">
                    {s.label}
                  </Link>
                </li>
              ))}
            {hits.slice(0, MAX).map((h) => (
              <li key={h.href + h.title}>
                <Link href={h.href} onClick={close} className="flex items-baseline gap-3 rounded-lg px-3 py-2.5 hover:bg-navy-800 focus:bg-navy-800">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-heading">{h.title}</span>
                    <span className="block truncate text-sm text-muted">{h.description}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{h.type}</span>
                </Link>
              </li>
            ))}
            {hits.length > MAX && (
              <li>
                <Link href={`/search?q=${encodeURIComponent(query)}`} onClick={close} className="block rounded-lg px-3 py-2.5 font-medium text-cyan-ohm hover:bg-navy-800 focus:bg-navy-800">
                  See all {hits.length} results
                </Link>
              </li>
            )}
          </ul>
        </div>
      </dialog>
    </>
  );
}
