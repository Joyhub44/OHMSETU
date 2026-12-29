/** One map of the site, used by the top bar, the phone menu, the footer and search. */
export interface NavItem {
  href: string;
  label: string;
  /** What a first-time visitor finds there */
  hint: string;
}

export const LEARN_NAV: NavItem[] = [
  { href: "/learn", label: "Lessons", hint: "Start from zero, one short lesson at a time" },
  { href: "/components", label: "Components", hint: "What each part does, its pins and its ratings" },
  { href: "/play", label: "Games", hint: "Practise fault finding, logic and colour codes" },
  { href: "/knowledge", label: "Calculators and glossary", hint: "Quick answers while you work" },
];

export const MAIN_NAV: NavItem[] = [
  { href: "/lab", label: "Virtual Lab", hint: "Build and measure circuits in the browser" },
  { href: "/projects", label: "Projects", hint: "Complete builds with parts, wiring and code" },
  { href: "/kits", label: "Kits", hint: "The parts you need for each level" },
  { href: "/services", label: "Services", hint: "Get help designing and building your idea" },
  { href: "/workshops", label: "Workshops", hint: "Sessions for schools and colleges" },
];

export const MORE_NAV: NavItem[] = [
  { href: "/updates", label: "Hardware updates", hint: "New boards, chips and sensors" },
  { href: "/dashboard", label: "My progress", hint: "Lessons done, saved parts and circuits" },
  { href: "/community", label: "Community", hint: "What you can share today" },
  { href: "/mentor", label: "AI Mentor", hint: "What is planned" },
];

export const isActivePath = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);
