"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { SearchDialog } from "./SearchDialog";
import { ThemeToggle } from "./ThemeToggle";
import { useApp } from "@/lib/app-state";
import { LEARN_NAV, MAIN_NAV, MORE_NAV, isActivePath, type NavItem } from "@/lib/nav";

const topLink = (active: boolean) =>
  `flex h-16 items-center gap-1 whitespace-nowrap border-b-2 px-3 text-[0.95rem] transition-colors ${active ? "border-cyan-ohm font-medium text-heading" : "border-transparent text-ink hover:text-cyan-ohm"}`;

function NavMenu({ id, label, items, pathname, align = "left" }: { id: string; label: string; items: NavItem[]; pathname: string; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        setOpen(false);
        button.current?.focus();
      }}
    >
      <button ref={button} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={id} className={topLink(items.some((l) => isActivePath(pathname, l.href)))}>
        {label} <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        // tabIndex keeps focus inside the menu when its padding is clicked
        <ul id={id} tabIndex={-1} className={`absolute top-full w-80 rounded-b-lg border border-line bg-navy-900 p-2 shadow-xl outline-none ${align === "right" ? "right-0" : "left-0"}`}>
          {items.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className="block rounded-lg px-3 py-2.5 hover:bg-navy-800">
                <span className="block font-medium text-heading">{l.label}</span>
                <span className="block text-sm text-muted">{l.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MobileGroup({ title, items, pathname }: { title: string; items: NavItem[]; pathname: string }) {
  return (
    <section>
      <h2 className="px-1 text-sm text-muted">{title}</h2>
      <ul className="mt-1 divide-y divide-line border-y border-line">
        {items.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={`block px-1 py-3 ${isActivePath(pathname, l.href) ? "text-cyan-ohm" : "text-heading"}`}>
              <span className="block font-medium">{l.label}</span>
              <span className="block text-sm text-muted">{l.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close the mobile menu on navigation
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // The menu is hidden on wide screens, so it must not keep the page locked after a resize.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const account = user ? { href: "/dashboard", label: "My account" } : { href: "/login", label: "Sign in" };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-navy-950">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" aria-label="OHMSETU home" className="shrink-0 lg:mr-4">
          <Logo compact />
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center lg:flex">
          <NavMenu key={`learn${pathname}`} id="learn-nav" label="Learn" items={LEARN_NAV} pathname={pathname} />
          {MAIN_NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? "page" : undefined} className={topLink(isActivePath(pathname, l.href))}>
              {l.label}
            </Link>
          ))}
          <NavMenu key={`more${pathname}`} id="more-nav" label="More" items={MORE_NAV} pathname={pathname} align="right" />
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <SearchDialog />
          <ThemeToggle />
          <Link href={account.href} className="hidden h-10 items-center whitespace-nowrap rounded-lg px-3 text-[0.95rem] font-medium text-ink hover:text-cyan-ohm sm:flex">
            {account.label}
          </Link>
          <button className="rounded-lg p-2 text-ink lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-navy-950 px-4 pb-10 pt-5 sm:px-6 lg:hidden">
          <div className="grid gap-7 sm:grid-cols-2">
            <MobileGroup title="Build and get help" items={MAIN_NAV} pathname={pathname} />
            <MobileGroup title="Learn" items={LEARN_NAV} pathname={pathname} />
            <MobileGroup title="More" items={MORE_NAV} pathname={pathname} />
          </div>
          <Link href={account.href} className="btn-primary mt-7 flex min-h-12 items-center justify-center rounded-lg font-semibold">
            {account.label}
          </Link>
        </nav>
      )}
    </header>
  );
}
