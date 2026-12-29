import Link from "next/link";
import { Logo } from "./Logo";
import { TaranggLink } from "./TaranggLink";

const cols = [
  {
    title: "Explore",
    links: [
      ["/components", "Component Universe"],
      ["/learn", "Learning paths"],
      ["/knowledge", "Knowledge Hub"],
      ["/updates", "Hardware updates"],
      ["/search", "Search"],
    ],
  },
  {
    title: "Build",
    links: [
      ["/lab", "Virtual Lab"],
      ["/projects", "Project Studio"],
      ["/kits", "Kits"],
      ["/play", "OHMSETU Play"],
      ["/mentor", "AI Mentor"],
    ],
  },
  {
    title: "Work with us",
    links: [
      ["/services", "Services"],
      ["/workshops", "Workshops"],
      ["/community", "Community"],
    ],
  },
  {
    title: "You",
    links: [
      ["/dashboard", "Dashboard"],
      ["/login", "Sign in / Register"],
      ["/settings", "Settings"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/70 bg-navy-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">
            Where Curiosity Becomes Creation. An Indian-born electronics learning, simulation and innovation ecosystem.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs text-muted">
            <span className="flex h-2 w-6 overflow-hidden rounded-full">
              <span className="flex-1 bg-saffron" />
              <span className="flex-1 bg-flag-white" />
              <span className="flex-1 bg-india-green" />
            </span>
            Made in India. Built for the World.
          </p>
          <div className="mt-4">
            <TaranggLink />
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wide text-ink">{c.title}</h2>
            <ul className="mt-3 space-y-2">
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted hover:text-cyan-ohm">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line/50 py-5 text-center text-xs text-muted">
        © 2026 OHMSETU · Educational content. Always verify designs against manufacturer datasheets before building.
      </div>
    </footer>
  );
}
