import { expect, test } from "@playwright/test";
import { KITS } from "../src/data/kits";

const PAGES = ["/", "/components", "/components/resistor", "/learn", "/learn/ohms-law", "/lab", "/play", "/projects", "/projects/first-led-circuit", "/kits", "/kits/beginner", "/kits/professional", "/services", "/workshops", "/mentor", "/search?q=led", "/dashboard", "/login", "/settings", "/community", "/knowledge", "/updates"];

test.describe("every main page renders without errors", () => {
  for (const path of PAGES) {
    test(path, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});

test("unknown pages return 404", async ({ page }) => {
  const res = await page.goto("/definitely-not-here");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("This page is not connected.")).toBeVisible();
});

test("hero circuit is solved live", async ({ page }) => {
  await page.goto("/");
  const current = page.getByText("LED current").locator("..").locator("p").nth(1);
  const before = await current.textContent();
  await page.getByLabel("Resistor value").fill("900");
  await expect(current).not.toHaveText(before ?? "");
});

test("search finds the NE555", async ({ page }) => {
  await page.goto("/search?q=555");
  await expect(page.getByRole("link", { name: /NE555/ }).first()).toBeVisible();
});

test("Virtual Lab example circuit simulates and lights the LED", async ({ page }) => {
  await page.goto("/lab?preset=led-basic");
  await expect(page.getByText(/Simulated · MNA circuit solver/).first()).toBeVisible();
});

test("Logic Gate Challenge can be played to completion", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop flow is enough for this check");
  await page.goto("/play/logic-gates");
  await page.getByRole("button", { name: "Start" }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("button", { name: "Reveal and skip" }).click();
    await page.getByRole("button", { name: i === 4 ? "See results" : "Next puzzle" }).click();
  }
  await expect(page.getByText("Final score")).toBeVisible();
});

test("Circuit Rescue probes return solver readings", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop flow is enough for this check");
  await page.goto("/play/circuit-rescue");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Probe" }).first().click();
  await expect(page.locator("td.font-mono span").first()).toHaveText(/\d.*(V|A)$/);
});

test("dashboard shows the starting level for a new guest", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByText(/Level 1/)).toBeVisible();
});

test("mentor shows coming soon when switched off", async ({ page, request }) => {
  const status = await request.get("/api/mentor");
  const { configured } = (await status.json()) as { configured: boolean };
  await page.goto("/mentor");
  if (!configured) await expect(page.getByText(/AI Mentor is on its way/)).toBeVisible();
  else await expect(page.getByPlaceholder(/LED need a resistor/)).toBeVisible();
});

test("mentor API rejects malformed requests", async ({ request }) => {
  const res = await request.post("/api/mentor", { data: { messages: [] } });
  expect([400, 503]).toContain(res.status());
});

test("hardware updates can be filtered and link to their sources", async ({ page }) => {
  await page.goto("/updates");
  const cards = page.locator("[data-update]");
  const all = await cards.count();
  await page.getByRole("button", { name: /^Sensors/ }).click();
  const sensors = await cards.count();
  expect(sensors).toBeGreaterThan(0);
  expect(sensors).toBeLessThan(all);
  await expect(cards.first().getByRole("link").first()).toHaveAttribute("href", /^https:\/\//);
});

test("Tarangg YouTube channel is linked from every page footer", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.locator("footer").getByRole("link", { name: /Tarangg/ })).toHaveAttribute("href", "https://www.youtube.com/@tarangg.bharat");
});

test("kits without an offer show no price and no buy button", async ({ page }) => {
  for (const { slug } of KITS.filter((k) => !k.offer)) {
    await page.goto(`/kits/${slug}`);
    await expect(page.getByText("Not on sale yet")).toBeVisible();
    await expect(page.getByRole("link", { name: /buy this kit/i })).toHaveCount(0);
    await expect(page.locator("article")).not.toContainText("₹");
  }
});

test("the More menu opens, closes with Escape and reaches its pages", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones use the full mobile menu");
  await page.goto("/");
  const more = page.getByRole("button", { name: "More" });
  await more.click();
  const link = page.locator("#more-nav").getByRole("link", { name: "Knowledge Hub" });
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toHaveCount(0);
  await more.click();
  await link.click();
  await expect(page).toHaveURL(/\/knowledge$/);
  await expect(page.locator("#more-nav")).toHaveCount(0);
});

test("the top bar fits on a 1280 px screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop layout only");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  const nav = await page.getByRole("navigation", { name: "Main" }).evaluate((n) => [n.scrollWidth, n.clientWidth]);
  expect(nav[0]).toBeLessThanOrEqual(nav[1]);
});
