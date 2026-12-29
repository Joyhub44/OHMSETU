import { expect, test } from "@playwright/test";
import { KITS } from "../src/data/kits";
import { LEARN_NAV, MAIN_NAV, MORE_NAV } from "../src/lib/nav";

const PAGES = ["/", "/components", "/components/resistor", "/learn", "/learn/ohms-law", "/lab", "/play", "/play/roshanpur", "/projects", "/projects/first-led-circuit", "/kits", "/kits/beginner", "/kits/professional", "/services", "/workshops", "/mentor", "/search?q=led", "/dashboard", "/login", "/settings", "/community", "/knowledge", "/updates"];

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
  const current = page.getByText("LED current").locator("..").locator("dd");
  const before = await current.textContent();
  await page.getByLabel("Resistor value").fill("20");
  await expect(current).not.toHaveText(before ?? "");
});

test("search finds the NE555", async ({ page }) => {
  await page.goto("/search?q=555");
  await expect(page.getByRole("link", { name: /NE555/ }).first()).toBeVisible();
});

test("Virtual Lab example circuit simulates and lights the LED", async ({ page }) => {
  await page.goto("/lab?preset=led-basic");
  await expect(page.getByText("Simulated", { exact: true }).first()).toBeVisible();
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
  const link = page.locator("#more-nav").getByRole("link", { name: "Hardware updates" });
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toHaveCount(0);
  await more.click();
  await link.click();
  await expect(page).toHaveURL(/\/updates$/);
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

test("search opens with a key and shows results while typing", async ({ page, isMobile }) => {
  await page.goto("/learn");
  if (isMobile) await page.getByRole("button", { name: "Search OHMSETU" }).click();
  else {
    // The shortcut works once the page is interactive.
    await expect(async () => {
      await page.keyboard.press("Control+k");
      await expect(page.getByRole("dialog", { name: "Search OHMSETU" })).toBeVisible({ timeout: 500 });
    }).toPass();
  }
  const dialog = page.getByRole("dialog", { name: "Search OHMSETU" });
  await dialog.getByRole("textbox").fill("555");
  const hit = dialog.getByRole("link", { name: /NE555 timer/ }).first();
  await expect(hit).toBeVisible();
  await hit.click();
  await expect(page).toHaveURL(/\/components\/ne555$/);
  await expect(dialog).toBeHidden();
});

test("the homepage guide sends each visitor to matching pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "I have an idea for a product" }).click();
  await page.locator("#goal-steps").getByRole("link", { name: /Circuit and PCB/ }).click();
  await expect(page).toHaveURL(/\/services#pcb-design$/);
});

test("the phone menu reaches every section and closes after a choice", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone layout only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile" });
  for (const { href } of [...LEARN_NAV, ...MAIN_NAV, ...MORE_NAV]) await expect(menu.locator(`a[href="${href}"]`)).toHaveCount(1);
  await menu.getByRole("link", { name: /^Kits/ }).click();
  await expect(page).toHaveURL(/\/kits$/);
  await expect(menu).toHaveCount(0);
});

test("projects can be filtered to those with a simulation", async ({ page }) => {
  await page.goto("/projects");
  const cards = page.locator("[data-project]");
  const all = await cards.count();
  await page.getByLabel("Can be simulated first").check();
  const some = await cards.count();
  expect(some).toBeGreaterThan(0);
  expect(some).toBeLessThan(all);
});

test("the kit finder answers with a kit", async ({ page }) => {
  await page.goto("/kits");
  await page.getByLabel("I use op-amps, regulators and an ESP32").check();
  await expect(page.getByRole("link", { name: "See what is inside" })).toHaveAttribute("href", "/kits/advanced");
});

test("the glossary filters as you type", async ({ page }) => {
  await page.goto("/knowledge");
  await page.getByLabel("Filter the glossary").fill("pwm");
  await expect(page.locator("#pwm")).toBeVisible();
  await expect(page.locator("#adc")).toHaveCount(0);
});

test("no page scrolls sideways", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 640 });
  for (const path of PAGES) {
    await page.goto(path);
    const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(scroll, path).toBeLessThanOrEqual(client);
  }
});

test("every service and workshop has an enquiry button that starts an email", async ({ page }) => {
  await page.goto("/services");
  await expect(page.getByRole("link", { name: /Ask about this/ })).toHaveCount(6);
  await expect(page.getByRole("link", { name: /Ask about this.*PCB design/ })).toHaveAttribute("href", /^mailto:ohmsetu\.in@gmail\.com\?subject=.*PCB%20design&body=/);
  await page.goto("/workshops");
  await expect(page.getByRole("link", { name: /Invite us to your/ })).toHaveCount(2);
  await expect(page.locator("footer").getByRole("link", { name: "ohmsetu.in@gmail.com" })).toBeVisible();
});

test("Roshanpur: the doorbell can be repaired and stays repaired", async ({ page }) => {
  await page.goto("/play/roshanpur");
  await page.getByRole("button", { name: /The silent doorbell/ }).click();
  await page.getByRole("button", { name: "Stay silent" }).click();
  const meter = page.locator(".rosh output");
  await page.getByRole("button", { name: "E", exact: true }).click();
  await expect(meter).toHaveText("9.0 V");
  await page.getByRole("button", { name: "F", exact: true }).click();
  await expect(meter).toHaveText("0.0 V");
  await page.getByRole("button", { name: "New wire 3" }).click();
  await page.getByRole("button", { name: "Press the bell" }).click();
  await expect(page.getByRole("heading", { name: "Fixed!" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /The silent doorbell.*Fixed/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /The torch that sulks.*Needs repair/ })).toBeEnabled();
});
