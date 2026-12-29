import { describe, expect, it } from "vitest";
import { enquiryLink } from "./contact";
import { JOURNEY, SERVICES } from "./services";
import { WORKSHOPS } from "./workshops";
import { PROJECTS } from "./projects";
import { GAMES } from "@/lib/games/catalog";
import { siteSearch } from "@/lib/search";

describe("services and workshops", () => {
  it("only links the journey to pages and services that exist", () => {
    const pages = ["/learn", "/kits", "/lab", ...SERVICES.map((s) => `/services#${s.id}`)];
    for (const step of JOURNEY) for (const l of step.links) expect(pages).toContain(l.href);
  });
  it("links workshops to real pages and gives sessions valid dates", () => {
    const pages = ["/lab", ...PROJECTS.map((p) => `/projects/${p.slug}`), ...GAMES.map((g) => `/play/${g.id}`)];
    for (const w of WORKSHOPS) {
      for (const l of w.tryFirst) expect(pages).toContain(l.href);
      for (const s of w.sessions) expect(new Date(`${s.date}T00:00:00Z`).toISOString().slice(0, 10)).toBe(s.date);
    }
  });
  it("builds an enquiry link only when contact details are set", () => {
    expect(enquiryLink("PCB design", {})).toBeNull();
    expect(enquiryLink("PCB design", { whatsapp: "910000000000" })).toMatch(/^https:\/\/wa\.me\/910000000000\?text=.*PCB%20design$/);
    expect(enquiryLink("PCB design", { email: "hello@example.com" })).toMatch(/^mailto:hello@example\.com\?subject=.*PCB%20design&body=/);
  });
  it("appears in site search", () => {
    expect(siteSearch("pcb design").some((h) => h.href === "/services#pcb-design")).toBe(true);
    expect(siteSearch("college workshop").some((h) => h.href === "/workshops#college")).toBe(true);
  });
});
