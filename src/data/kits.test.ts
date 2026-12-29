import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { KIT_IMAGE_ALT } from "@/components/kits/KitImage";
import { getComponent } from "./components";
import { KITS, kitItems, kitPartsList } from "./kits";
import { ALL_LESSONS, LEARNING_PATHS } from "./lessons";
import { PROJECTS, getProject } from "./projects";
import { siteSearch } from "@/lib/search";

/** Component slugs available once a learner owns this kit and every kit before it. */
const partsUpTo = (index: number) => new Set(KITS.slice(0, index + 1).flatMap((k) => kitItems(k).map((i) => i.component)));

describe("kits", () => {
  it("has one kit per learning path, in order", () => {
    expect(KITS.map((k) => k.slug)).toEqual(LEARNING_PATHS.map((p) => p.id));
  });

  it("only links to components that exist", () => {
    for (const k of KITS) for (const i of kitItems(k)) if (i.component) expect(getComponent(i.component), i.component).toBeDefined();
  });

  it("covers every component used in the beginner lessons", () => {
    const parts = partsUpTo(0);
    for (const l of ALL_LESSONS) for (const c of l.components) expect(parts.has(c), `${l.id}: ${c}`).toBe(true);
  });

  it("covers the components of every project it claims to build", () => {
    KITS.forEach((k, i) => {
      const parts = partsUpTo(i);
      for (const slug of k.projects) {
        const p = getProject(slug);
        expect(p, slug).toBeDefined();
        for (const c of [...p!.components, ...p!.bom.flatMap((b) => b.component ?? [])]) expect(parts.has(c), `${slug}: ${c}`).toBe(true);
      }
    });
  });

  it("assigns every project to a kit of its own level", () => {
    for (const p of PROJECTS) {
      const kit = KITS.find((k) => k.projects.includes(p.slug));
      expect(kit?.slug, p.slug).toBe(p.difficulty.toLowerCase());
    }
  });

  it("only offers a kit for sale with a real price and a secure link", () => {
    for (const k of KITS) {
      if (!k.offer) continue;
      expect(k.offer.priceInr).toBeGreaterThan(0);
      expect(k.offer.url).toMatch(/^https:\/\//);
    }
  });

  it("has a picture and a description of it for every kit", () => {
    for (const k of KITS) {
      expect(existsSync(`public/kits/${k.slug}.webp`), k.slug).toBe(true);
      expect(KIT_IMAGE_ALT[k.slug], k.slug).toContain(k.name);
    }
  });

  it("writes every item into the parts list, and search finds kits", () => {
    for (const k of KITS) for (const i of kitItems(k)) expect(kitPartsList(k)).toContain(i.item);
    expect(siteSearch("foundations kit").some((h) => h.href === "/kits/beginner")).toBe(true);
  });
});
