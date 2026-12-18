import { COMPONENTS_A } from "./components-a";
import { COMPONENTS_B } from "./components-b";
import type { ComponentProfile } from "./types";

export const COMPONENTS: ComponentProfile[] = [...COMPONENTS_A, ...COMPONENTS_B];

export const getComponent = (slug: string) => COMPONENTS.find((c) => c.slug === slug);

export function searchComponents(query: string, list: ComponentProfile[] = COMPONENTS): ComponentProfile[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  const terms = q.split(/\s+/);
  return list
    .map((c) => {
      const hay = [c.name, c.partNumber ?? "", c.tagline, c.summary, c.category, ...c.keywords].join(" ").toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (!hay.includes(t)) return { c, score: -1 };
        if (c.name.toLowerCase().includes(t)) score += 3;
        if (c.keywords.some((k) => k.includes(t))) score += 2;
        score += 1;
      }
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);
}
