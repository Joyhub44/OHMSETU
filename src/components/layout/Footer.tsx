import Link from "next/link";
import { LEARN_NAV, MAIN_NAV } from "@/lib/nav";
import { CONTACT } from "@/data/contact";
import { Logo } from "./Logo";
import { TaranggLink } from "./TaranggLink";

const LINKS = (hrefs: string[]) => MAIN_NAV.filter((l) => hrefs.includes(l.href));

const COLS = [
  { title: "Learn", links: LEARN_NAV },
  { title: "Build", links: LINKS(["/lab", "/projects", "/kits"]) },
  { title: "Work with us", links: LINKS(["/services", "/workshops"]) },
  {
    title: "More",
    links: [
      { href: "/updates", label: "Hardware updates" },
      { href: "/community", label: "Community" },
      { href: "/mentor", label: "AI Mentor" },
      { href: "/dashboard", label: "My progress" },
      { href: "/settings", label: "Settings" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="slab">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.7fr_repeat(4,1fr)]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-sm">Where curiosity becomes creation. Made in India, built for the world.</p>
          <div className="mt-4 flex h-1 w-24" aria-hidden>
            <span className="flex-1 bg-saffron" />
            <span className="flex-1 bg-[#ffffff]" />
            <span className="flex-1 bg-india-green" />
          </div>
          {CONTACT.email && (
            <a href={`mailto:${CONTACT.email}`} className="mt-4 flex min-h-11 w-fit items-center text-sm font-medium text-heading underline underline-offset-4">
              {CONTACT.email}
            </a>
          )}
          <TaranggLink className="mt-3" />
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <h2 className="font-display text-lg font-semibold text-heading">{c.title}</h2>
            <ul className="mt-3 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm hover:text-heading hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="border-t border-line py-6 text-sm">
          © 2026 OHMSETU. Educational content: check every design against the manufacturer&apos;s datasheet before you build it.
        </p>
      </div>
    </footer>
  );
}
