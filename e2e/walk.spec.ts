import { expect, test } from "@playwright/test";
import { stops } from "../src/data/stops";
import { atStop, captionOffset, readout, scrollToProgress, stage, startWalk } from "./helpers";

test("scrolling down moves the world left, and scrolling up brings it back", async ({ page }) => {
  await startWalk(page);
  expect(await captionOffset(page, "The first dinosaurs")).toBe(2);
  await scrollToProgress(page, 1.5);
  await expect.poll(() => captionOffset(page, "The first dinosaurs")).toBe(0.5);
  await expect(readout(page)).toContainText("239 million years ago");
  await scrollToProgress(page, 2);
  await expect.poll(() => captionOffset(page, "The first dinosaurs")).toBe(0);
  await scrollToProgress(page, 1);
  await expect.poll(() => captionOffset(page, "The first dinosaurs")).toBe(1);
  await atStop(page, "euparkeria");
});

test("the ruler slides to scale under the needle", async ({ page }) => {
  await startWalk(page);
  const needle = page.getByTestId("needle");
  for (const i of [3, 9, 12]) {
    await scrollToProgress(page, i);
    await atStop(page, stops[i].id);
    const pin = page.locator(`[data-pin="${stops[i].id}"]`);
    await expect
      .poll(async () => {
        const [a, b] = [(await pin.boundingBox())!, (await needle.boundingBox())!];
        return Math.abs(a.x + a.width / 2 - (b.x + b.width / 2));
      })
      .toBeLessThan(1.5);
  }
});

test("scrolling comes to rest on a stop", async ({ page }) => {
  await startWalk(page);
  await page.evaluate(() => scrollBy({ top: innerHeight * 2.3, behavior: "smooth" }));
  await expect
    .poll(() =>
      page.evaluate((count) => {
        const walk = document.querySelector<HTMLElement>("[data-walk]")!;
        const progress = (scrollY - walk.offsetTop) / (walk.offsetHeight / count);
        return progress > 1 && Math.abs(progress - Math.round(progress)) < 0.01;
      }, stops.length),
    )
    .toBe(true);
});

test("the distance reaches exactly one mile at the impact", async ({ page }) => {
  await startWalk(page);
  await scrollToProgress(page, 12);
  await expect(readout(page)).toContainText("66 million years ago");
  await expect(readout(page)).toContainText("1.00 mile");
});

test("next and previous step through the stops and stop at the ends", async ({ page }) => {
  await startWalk(page);
  const [previous, next] = [page.getByRole("button", { name: "Previous stop" }), page.getByRole("button", { name: "Next stop" })];
  await expect(previous).toBeDisabled();
  await next.click();
  await atStop(page, "euparkeria");
  await next.click();
  await atStop(page, "eoraptor");
  await previous.click();
  await atStop(page, "euparkeria");
  await scrollToProgress(page, 12);
  await expect(next).toBeDisabled();
});

test("the list of stops jumps anywhere and closes", async ({ page }) => {
  await startWalk(page);
  await page.getByRole("button", { name: "All stops" }).click();
  const list = page.getByRole("navigation", { name: "All stops" });
  await expect(list.getByRole("link")).toHaveCount(stops.length);
  await list.getByRole("link", { name: /A river monster/ }).click();
  await atStop(page, "spinosaurus");
  await expect(list).toBeHidden();
});

test("a stop's link opens on that stop, and the address follows the walk", async ({ page }) => {
  await startWalk(page, "#velociraptor");
  await atStop(page, "velociraptor");
  await scrollToProgress(page, 3);
  await expect(page).toHaveURL(/#plateosaurus$/);
});

test("opening a dossier and going back returns to the same stop", async ({ page }) => {
  await startWalk(page, "#brachiosaurus");
  await page.getByRole("link", { name: "Stegosaurus" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Stegosaurus" })).toBeVisible();
  await page.getByRole("link", { name: "See it on the walk" }).click();
  await atStop(page, "brachiosaurus");
  await page.goBack();
  await page.goBack();
  await atStop(page, "brachiosaurus");
});

test("the keyboard reaches a caption off screen and brings it into view", async ({ page }) => {
  await startWalk(page);
  await page.getByRole("link", { name: "Iguanodon" }).focus();
  await atStop(page, "iguanodon");
  await expect.poll(() => captionOffset(page, "The first flowers")).toBe(0);
});

test("the end of the mile leads on to the dossiers", async ({ page }) => {
  await startWalk(page, "#impact");
  await page.getByRole("link", { name: "Meet them all" }).click();
  await expect(page).toHaveURL(/\/dinosaurs$/);
});

test("with reduced motion, stops change in place and nothing slides", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startWalk(page);
  await scrollToProgress(page, 1.6);
  await atStop(page, "eoraptor");
  await expect.poll(() => captionOffset(page, "The first dinosaurs")).toBe(0);
  await scrollToProgress(page, 1.4);
  await expect.poll(() => captionOffset(page, "Before the dinosaurs")).toBe(0);
});

test("without WebGL, a still picture stands in", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await startWalk(page, "#spinosaurus");
  await expect(stage(page)).toHaveAttribute("data-scene", "still");
  const still = page.getByTestId("window").getByRole("img");
  await expect(still).toHaveAttribute("src", /spinosaurus/);
  await expect.poll(() => still.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("every stop reads as an ordinary page", async ({ page }) => {
    await page.goto("/");
    let last = -1;
    for (const stop of stops) {
      const heading = page.getByRole("heading", { name: stop.title });
      await expect(heading).toBeVisible();
      const box = (await heading.boundingBox())!;
      expect(box.y).toBeGreaterThan(last);
      expect(box.x).toBeLessThan(400);
      last = box.y;
    }
  });
});
