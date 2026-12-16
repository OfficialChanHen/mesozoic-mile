import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dossiers } from "../src/data/dossiers";
import { infoPages, stage, startWalk } from "./helpers";

const scanned = ["/", ...infoPages, "/dinosaurs?q=xyzzy", "/dinosaurs/spinosaurus", "/dinosaurs/euparkeria", "/dinosaurs/massospondylus", "/dinosaurs/tsidiiyazhi"];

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

test("the collection can be searched, and says so when nothing matches", async ({ page }) => {
  await page.goto("/dinosaurs");
  const list = page.locator(".collection a");
  const search = page.getByRole("searchbox", { name: "Find a dinosaur" });
  await search.fill("T. rex");
  await expect(list).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("1 animal");
  await expect(page.getByRole("link", { name: /^Tyrannosaurus/ })).toBeVisible();
  await search.fill("xyzzy");
  await expect(page.getByRole("status")).toHaveText("No animals");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(list).toHaveCount(dossiers.length);
  await expect(search).toHaveValue("");
});

test("the first phone screen of the collection has the search, the periods and the map", async ({ page, viewport }) => {
  await page.goto("/dinosaurs");
  for (const item of [page.getByRole("searchbox"), page.getByRole("button", { name: "Cretaceous" }), page.getByTestId("map")]) {
    const box = (await item.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(viewport!.height);
  }
});

test("filters combine, and are still there after opening a dossier and going back", async ({ page }) => {
  await page.goto("/dinosaurs");
  const list = page.locator(".collection a");
  await page.getByRole("button", { name: "Jurassic" }).click();
  const more = page.getByRole("button", { name: "Place, food and group" });
  if (await more.isVisible()) await more.click();
  await page.getByLabel("Found in").selectOption("Africa");
  await page.getByLabel("Food").selectOption("plants");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Jurassic"]);
  const count = await list.count();
  expect(count).toBeLessThan(6);
  await page.getByRole("link", { name: /^Kentrosaurus/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kentrosaurus" })).toBeVisible();
  await page.goBack();
  await expect(list).toHaveCount(count);
  await expect(page.getByRole("button", { name: "Jurassic" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Found in")).toHaveValue("Africa");
});

test("tapping a continent on the map shows what was found there", async ({ page }) => {
  await page.goto("/dinosaurs");
  await page.locator('[data-continent="Antarctica"]').dispatchEvent("click");
  await expect(page.getByRole("status")).toHaveText("1 animal");
  await expect(page.getByLabel("Found in")).toHaveValue("Antarctica");
  await expect(page.getByTestId("map").locator("circle")).toHaveCount(1);
});

test("a dossier is in its period's color, with a map of where it was found", async ({ page }) => {
  for (const [slug, period, color] of [["coelophysis", "Triassic", "rgb(129, 43, 146)"], ["kentrosaurus", "Jurassic", "rgb(52, 178, 201)"], ["triceratops", "Cretaceous", "rgb(127, 198, 78)"]]) {
    await page.goto(`/dinosaurs/${slug}`);
    await expect(page.locator(".lived")).toContainText(period);
    await expect(page.locator(".lived")).toHaveCSS("background-color", color);
    const pin = page.getByTestId("map").locator("circle").first();
    await expect(pin).toHaveCSS("fill", color);
    await expect(pin).toBeVisible();
  }
});

test("a dossier leads to those alive at the same time, and relatives link both ways", async ({ page }) => {
  await page.goto("/dinosaurs/tyrannosaurus");
  const company = page.locator(".company");
  await expect(company).toContainText("Triceratops");
  await expect(company).not.toContainText("Stegosaurus");
  await page.locator(".relatives").getByRole("link", { name: "Tarbosaurus" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Tarbosaurus" })).toBeVisible();
  await expect(page.locator(".relatives").getByRole("link", { name: "Tyrannosaurus" })).toBeVisible();
});

test("a dossier answers where, when, how big, who with, and one fun fact", async ({ page }) => {
  await page.goto("/dinosaurs/velociraptor");
  const main = page.getByRole("main");
  for (const text of ["75 to 71 million years ago", "Mongolia and northern China", "1.5 to 2.1 m", "The swift thief", "Tsaagan", "size of a turkey"]) await expect(main).toContainText(text);
  // The pronunciation and the nickname each get a line.
  await expect(page.locator(".dossier-intro p").nth(0)).toHaveText("veh-LOSS-ih-rap-tor");
  await expect(page.locator(".dossier-intro p").nth(1)).toHaveText("The swift thief");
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

test("the timeline has a dated line wherever one period gives way to the next", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [slug, dates] of [["brachiosaurus", ["251.9", "201.4", "143.1", "66"]], ["tsidiiyazhi", ["251.9", "201.4", "143.1", "66"]]] as const) {
    await page.goto(`/dinosaurs/${slug}`);
    const lines = page.locator(".range-line");
    await expect(lines).toHaveText([...dates]);
    const at = await lines.evaluateAll((all) => all.map((line) => line.getBoundingClientRect().left));
    const bands = await page.locator(".range-bands .band").evaluateAll((all) => all.map((band) => band.getBoundingClientRect().left));
    bands.forEach((left, i) => expect(Math.abs(left - at[i])).toBeLessThan(2));
    const labels = await lines.locator("span").evaluateAll((all) => all.map((label) => label.getBoundingClientRect()).map(({ left, right }) => ({ left, right })));
    labels.slice(1).forEach((label, i) => expect(label.left).toBeGreaterThan(labels[i].right));
  }
});

test("two pointers mark when an animal lived, and say the dates", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [slug, from, to, label] of [["velociraptor", 75, 71, "75 to 71"], ["euparkeria", 247, 247, "about 247"], ["tsidiiyazhi", 62.5, 62.2, "62.5 to 62.2"]] as const) {
    await page.goto(`/dinosaurs/${slug}`);
    const bands = (await page.locator(".range-bands").boundingBox())!;
    const [first, last] = await page.locator(".range-pointer").evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map(({ left, right, bottom }) => ({ left, right, bottom })));
    const end = slug === "tsidiiyazhi" ? 62 : 66;
    const x = (ma: number) => bands.x + (bands.width * (251.9 - ma)) / (251.9 - end);
    // The tips are the inner edges, and they touch the band.
    expect(Math.abs(first.right - x(from))).toBeLessThan(1.5);
    expect(Math.abs(last.left - x(to))).toBeLessThan(1.5);
    expect(Math.abs(first.bottom - bands.y)).toBeLessThan(2);
    const says = page.locator(".range-dates");
    await expect(says).toHaveText(label);
    const box = (await says.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(bands.x - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(bands.x + bands.width + 1);
  }
});

test("a labeled control moves the map between today and the animal's own time", async ({ page }) => {
  await page.goto("/dinosaurs/kentrosaurus");
  const control = page.getByRole("radiogroup", { name: "Show the continents" });
  const now = control.getByRole("radio", { name: "Today" });
  const then = control.getByRole("radio", { name: "150 million years ago" });
  const pin = page.getByTestId("map").locator("circle").first();
  const top = async () => Math.round((await pin.boundingBox())!.y - (await page.getByTestId("map").boundingBox())!.y);
  const today = await top();
  await expect(now).toBeChecked();
  await expect(page.locator('[data-land="then"]')).toHaveCSS("opacity", "0");

  await now.focus();
  await page.keyboard.press("ArrowRight");
  await expect(then).toBeChecked();
  await expect(page.locator('[data-land="then"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('[data-land="now"]')).toHaveCSS("opacity", "0");
  // East Africa has drifted north since.
  await expect.poll(top).toBeGreaterThan(today + 10);

  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await now.click();
  await expect(now).toBeChecked();
  await expect.poll(top).toBe(today);
});

test("both sides of the map control are finger-sized and their words fit", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/dinosaurs/kentrosaurus");
  const sides = page.locator(".segments label");
  await expect(sides).toHaveCount(2);
  for (const side of await sides.all()) {
    expect((await side.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await side.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    expect(await side.evaluate((el) => el.querySelector("span")!.getClientRects().length)).toBe(1);
  }
});

test("sharing a dossier shows that animal", async ({ page, request }) => {
  await page.goto("/dinosaurs/velociraptor");
  const meta = (name: string) => page.locator(`meta[property="og:${name}"]`).getAttribute("content");
  expect(await meta("image")).toContain("/share/velociraptor.jpg");
  expect(await meta("image:alt")).toContain("Velociraptor");
  expect(await meta("title")).toContain("Velociraptor");
  expect(await meta("site_name")).toBe("Mesozoic Mile");
  const image = await request.get("/share/velociraptor.jpg");
  expect(image.headers()["content-type"]).toBe("image/jpeg");
  expect((await image.body()).length).toBeLessThan(300_000);
});
