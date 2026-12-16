import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dossiers } from "../src/data/dossiers";
import { infoPages, stage, startWalk } from "./helpers";

const scanned = ["/", ...infoPages, "/dinosaurs/spinosaurus", "/dinosaurs/euparkeria"];

for (const colorScheme of ["light", "dark"] as const)
  for (const path of scanned)
    test(`${path} passes the accessibility scan in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });

test("the collection lists every dossier and opens one", async ({ page }) => {
  await page.goto("/dinosaurs");
  for (const dossier of dossiers) await expect(page.getByRole("link", { name: new RegExp(`^${dossier.name}`) })).toBeVisible();
  await page.getByRole("link", { name: /^Triceratops/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Triceratops" })).toBeVisible();
});

test("a dossier answers where, when, how big, who with, and one fun fact", async ({ page }) => {
  await page.goto("/dinosaurs/velociraptor");
  const main = page.getByRole("main");
  for (const text of ["75 to 71 million years ago", "Mongolia and northern China", "1.5 to 2.1 m", "Swift thief", "Tsaagan", "size of a turkey"]) await expect(main).toContainText(text);
  await expect(page.getByRole("img", { name: "Velociraptor, side on" })).toBeVisible();
  await expect(main.getByRole("link", { name: /Wikipedia/ })).toHaveAttribute("rel", "noopener noreferrer");
});

test("Euparkeria's dossier says it isn't a dinosaur", async ({ page }) => {
  await page.goto("/dinosaurs/euparkeria");
  await expect(page.getByRole("main")).toContainText("Not a dinosaur");
});

test("an unknown address offers ways back", async ({ page }) => {
  for (const path of ["/no-such-page", "/dinosaurs/godzilla"]) {
    expect((await page.goto(path))!.status()).toBe(404);
    await expect(page.getByRole("main").getByRole("link")).toHaveCount(2);
  }
});

test("nothing is stored and nothing leaves the site", async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) outside.push(request.url());
  });
  await startWalk(page);
  await expect(stage(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
  expect(outside).toEqual([]);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie.length])).toEqual([0, 0, 0]);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
});

test("the creator is credited on every kind of page", async ({ page }) => {
  for (const path of ["/", "/dinosaurs", "/about"]) {
    await page.goto(path);
    await expect(page.getByRole("contentinfo")).toContainText("Made by Chan Hen");
    await expect(page.getByRole("contentinfo").getByRole("link", { name: "officialchanhen@gmail.com" })).toHaveAttribute("href", "mailto:officialchanhen@gmail.com");
  }
});
