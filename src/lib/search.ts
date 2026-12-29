import { COMPONENTS, searchComponents } from "@/data/components";
import { ALL_LESSONS } from "@/data/lessons";
import { PROJECTS } from "@/data/projects";
import { KITS, kitItems, kitPath } from "@/data/kits";
import { GLOSSARY } from "@/data/knowledge";
import { SERVICES } from "@/data/services";
import { WORKSHOPS } from "@/data/workshops";
import { UPDATES } from "@/data/updates";
import { GAMES } from "@/lib/games/catalog";

export interface SearchHit {
  type: "Component" | "Lesson" | "Project" | "Kit" | "Game" | "Glossary" | "Update" | "Service" | "Workshop";
  title: string;
  description: string;
  href: string;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD");

/** Every query word must appear somewhere in the haystack. */
function matches(query: string, ...fields: string[]) {
  const hay = norm(fields.join(" "));
  return norm(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export function siteSearch(query: string): SearchHit[] {
  const q = query.trim().slice(0, 100);
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const c of searchComponents(q, COMPONENTS)) hits.push({ type: "Component", title: c.name, description: c.tagline, href: `/components/${c.slug}` });
  for (const l of ALL_LESSONS)
    if (matches(q, l.title, l.goal, l.keyPoints.join(" "), l.sections.map((s) => s.heading + " " + s.paragraphs.join(" ")).join(" ")))
      hits.push({ type: "Lesson", title: l.title, description: l.goal, href: `/learn/${l.id}` });
  for (const p of PROJECTS)
    if (matches(q, p.title, p.summary, p.category, p.application, p.components.join(" ")))
      hits.push({ type: "Project", title: p.title, description: p.summary, href: `/projects/${p.slug}` });
  for (const k of KITS)
    if (matches(q, "kit", k.name, k.tagline, k.summary, kitPath(k).level, kitItems(k).map((i) => i.item).join(" ")))
      hits.push({ type: "Kit", title: k.name, description: k.summary, href: `/kits/${k.slug}` });
  for (const s of SERVICES)
    if (matches(q, "service", s.name, s.tagline, s.summary, s.covers.join(" "))) hits.push({ type: "Service", title: s.name, description: s.summary, href: `/services#${s.id}` });
  for (const w of WORKSHOPS)
    if (matches(q, "workshop", w.name, w.audience, w.summary, w.topics.join(" "))) hits.push({ type: "Workshop", title: w.name, description: w.summary, href: `/workshops#${w.id}` });
  if (matches(q, "roshanpur", "story game", "circuit", "electricity")) hits.push({ type: "Game", title: "Roshanpur", description: "Bring the lights back to a dark town, one working circuit at a time.", href: "/play/roshanpur" });
  for (const g of GAMES) if (matches(q, g.title, g.tagline, g.skill, g.description)) hits.push({ type: "Game", title: g.title, description: g.tagline, href: `/play/${g.id}` });
  for (const t of GLOSSARY)
    if (matches(q, t.term, t.definition)) hits.push({ type: "Glossary", title: t.term, description: t.definition, href: `/knowledge#${t.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` });
  for (const u of UPDATES)
    if (matches(q, u.title, u.maker, u.summary, u.facts.join(" "))) hits.push({ type: "Update", title: u.title, description: u.summary, href: `/updates#${u.id}` });
  return hits;
}
