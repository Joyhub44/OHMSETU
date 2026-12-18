import { describe, expect, it } from "vitest";
import { MentorRequest, MAX_MESSAGE_CHARS } from "./schema";
import { rateLimit } from "./rate-limit";
import { buildSystemPrompt } from "./prompt";
import { siteSearch } from "@/lib/search";

describe("mentor request validation", () => {
  it("accepts a normal conversation and defaults mode", () => {
    const r = MentorRequest.safeParse({ messages: [{ role: "user", content: "What is a diode?" }] });
    expect(r.success && r.data.mode).toBe("mentor");
  });
  it("rejects oversize messages, unknown roles and assistant-last conversations", () => {
    expect(MentorRequest.safeParse({ messages: [{ role: "user", content: "x".repeat(MAX_MESSAGE_CHARS + 1) }] }).success).toBe(false);
    expect(MentorRequest.safeParse({ messages: [{ role: "system", content: "hi" }] }).success).toBe(false);
    expect(MentorRequest.safeParse({ messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] }).success).toBe(false);
    expect(MentorRequest.safeParse({ mode: "root", messages: [{ role: "user", content: "a" }] }).success).toBe(false);
  });
});

describe("rate limit", () => {
  it("blocks after the limit and resets after the window", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, t).ok).toBe(true);
    expect(rateLimit("k", 3, 1000, t + 10).ok).toBe(false);
    expect(rateLimit("k", 3, 1000, t + 1001).ok).toBe(true);
  });
});

describe("system prompt grounding", () => {
  it("includes curated component data and the unvalidated-draft rule for projects", () => {
    const p = buildSystemPrompt("project", { component: "lm7805" });
    expect(p).toContain("Unvalidated AI draft");
    expect(p).toMatch(/7805/);
  });
  it("ignores unknown context ids", () => {
    expect(buildSystemPrompt("mentor", { component: "does-not-exist" })).not.toContain("profile for");
  });
});

describe("site search", () => {
  it("finds components, lessons and glossary terms", () => {
    const types = new Set(siteSearch("voltage divider").map((h) => h.type));
    expect(types.has("Lesson")).toBe(true);
    expect(siteSearch("555").some((h) => h.href === "/components/ne555")).toBe(true);
    expect(siteSearch("")).toEqual([]);
  });
});
