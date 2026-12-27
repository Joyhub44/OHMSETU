"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogIn, Menu, Search, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { useApp } from "@/lib/app-state";
import { levelFor } from "@/lib/progress/model";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/components", label: "Components" },
  { href: "/learn", label: "Learn" },
  { href: "/play", label: "Play" },
  { href: "/lab", label: "Virtual Lab" },
  { href: "/projects", label: "Projects" },
  { href: "/kits", label: "Kits" },
  { href: "/knowledge", label: "Knowledge Hub" },
  { href: "/updates", label: "Updates" },
  { href: "/community", label: "Community" },
  { href: "/mentor", label: "AI Mentor" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { progress, user, ready } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const lvl = levelFor(progress.xp);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu on navigation
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-navy-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 xl:gap-2">
        <Link href="/" aria-label="OHMSETU home" className="shrink-0">
          <Logo compact />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-0.5 xl:flex">
          {NAV_LINKS.slice(1).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-lg px-1.5 py-1.5 text-sm transition-colors ${
                isActive(l.href) ? "bg-cyan-ohm/10 text-cyan-ohm" : "text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/search?q=${encodeURIComponent(q)}`);
            }}
            className="hidden items-center rounded-lg border border-line bg-navy-900 px-2 md:flex xl:hidden"
          >
            <Search className="h-4 w-4 text-muted" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search components, lessons…"
              aria-label="Search OHMSETU"
              className="w-40 bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted/70 lg:w-48"
            />
          </form>
          <Link href="/search" className="rounded-lg p-2 text-muted hover:text-ink md:hidden xl:block" aria-label="Search">
            <Search className="h-5 w-5" />
          </Link>

          <Link
            href="/dashboard"
            className="hidden items-center gap-2 whitespace-nowrap rounded-lg border border-line bg-navy-900 px-2.5 py-1.5 text-xs sm:flex"
            title={`Level ${lvl.level} · ${lvl.title}`}
          >
            <LayoutDashboard className="h-4 w-4 text-cyan-ohm" aria-hidden />
            <span className="font-mono text-ink">{ready ? progress.xp : "–"} XP</span>
            <span className="rounded bg-emerald-ohm/15 px-1.5 py-0.5 font-semibold text-emerald-ohm">L{lvl.level}</span>
          </Link>

          {user ? (
            <Link href="/dashboard" className="hidden h-8 w-8 items-center justify-center rounded-full bg-cyan-ohm/20 text-sm font-semibold text-cyan-ohm sm:flex" aria-label="Your dashboard">
              {(user.user_metadata?.display_name as string | undefined)?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? "U"}
            </Link>
          ) : (
            <Link href="/login" className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg btn-gradient px-3 py-1.5 text-sm font-semibold sm:flex">
              <LogIn className="h-4 w-4" aria-hidden /> Sign in
            </Link>
          )}

          <ThemeToggle />

          <button
            className="rounded-lg p-2 text-ink xl:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-navy-950 px-4 pb-4 xl:hidden">
          <ul className="grid grid-cols-2 gap-1 pt-3 sm:grid-cols-3">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`block rounded-lg px-3 py-2 text-sm ${isActive(l.href) ? "bg-cyan-ohm/10 text-cyan-ohm" : "text-ink hover:bg-navy-800"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/dashboard" className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-navy-800">
                Dashboard · {progress.xp} XP
              </Link>
            </li>
            {!user && (
              <li>
                <Link href="/login" className="block rounded-lg px-3 py-2 text-sm font-semibold text-cyan-ohm hover:bg-navy-800">
                  Sign in
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
