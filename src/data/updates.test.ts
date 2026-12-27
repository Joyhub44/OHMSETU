import { describe, expect, it } from "vitest";
import { COMPONENTS } from "./components";
import { UPDATES, formatUpdateDate } from "./updates";
import { siteSearch } from "@/lib/search";

const isRealDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

describe("hardware updates", () => {
  it("gives every entry a real date, a check date that follows it and an https source", () => {
    for (const u of UPDATES) {
      expect(isRealDate(u.date), u.id).toBe(true);
      expect(isRealDate(u.checked), u.id).toBe(true);
      expect(u.checked >= u.date, u.id).toBe(true);
      expect(u.sources.length, u.id).toBeGreaterThan(0);
      for (const s of u.sources) expect(new URL(s.url).protocol, u.id).toBe("https:");
    }
  });
  it("has unique ids, newest first, and only links to component profiles that exist", () => {
    expect(new Set(UPDATES.map((u) => u.id)).size).toBe(UPDATES.length);
    expect(UPDATES.map((u) => u.date)).toEqual(UPDATES.map((u) => u.date).toSorted().reverse());
    const slugs = new Set(COMPONENTS.map((c) => c.slug));
    for (const u of UPDATES) if (u.related) expect(slugs.has(u.related.slug), u.id).toBe(true);
  });
  it("formats dates without a time-zone shift and appears in site search", () => {
    expect(formatUpdateDate("2026-12-23")).toBe("23 Dec 2026");
    expect(siteSearch("CH32X035").some((h) => h.href === "/updates#xiao-ch32x035")).toBe(true);
  });
});
