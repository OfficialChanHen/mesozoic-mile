import { expect, test } from "@playwright/test";
import { stops } from "../src/data/stops";
import { atStop, captionOffset, readout, scrolledTo, scrollToProgress, stage, startWalk } from "./helpers";

test("captions swipe out and in with the scroll, both ways", async ({ page }) => {
  await startWalk(page);
  const [before, after] = ["Before the dinosaurs", "The first dinosaurs"];
  expect(await captionOffset(page, after)).toBe(2);
  await scrollToProgress(page, 1);
  await expect.poll(() => captionOffset(page, before)).toBe(0);
  await scrollToProgress(page, 1.5);
  await expect.poll(() => captionOffset(page, before)).toBe(-0.5);
  await expect.poll(() => captionOffset(page, after)).toBe(0.5);
  await expect(readout(page)).toContainText("239 million years ago");
  await scrollToProgress(page, 2);
  await expect.poll(() => captionOffset(page, before)).toBe(-1);
  await expect.poll(() => captionOffset(page, after)).toBe(0);
  await scrollToProgress(page, 1);
  await expect.poll(() => captionOffset(page, after)).toBe(1);
  await atStop(page, "euparkeria");
});

test("the walk glides after the scroll instead of jumping with it", async ({ page }) => {
  await startWalk(page);
  const offsets = await page.evaluate(async () => {
    const title = document.querySelector(".caption-title")!;
    const walk = document.querySelector<HTMLElement>("[data-walk]")!;
    scrollTo({ top: walk.offsetTop + innerHeight * 0.6, behavior: "instant" });
    const seen: number[] = [];
    const end = performance.now() + 1200;
    while (performance.now() < end) {
      await new Promise(requestAnimationFrame);
      seen.push(new DOMMatrix(getComputedStyle(title).transform).m41);
    }
    return seen;
  });
  expect(new Set(offsets).size).toBeGreaterThan(4);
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

test("near a stop, the walk waits, then eases onto it", async ({ page }) => {
  await startWalk(page);
  await scrollToProgress(page, 1.86);
  await page.waitForTimeout(150);
  expect(await scrolledTo(page)).toBeCloseTo(1.86, 1);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(2, 2);
  // Let the last frame of the first pull finish before scrolling off again.
  await page.waitForTimeout(300);
  await scrollToProgress(page, 2.13);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(2, 2);
});

test("away from a stop, the walk stays where it was left", async ({ page }) => {
  await startWalk(page);
  for (const spot of [1.3, 1.5, 1.72]) {
    await scrollToProgress(page, spot);
    await page.waitForTimeout(1600);
    expect(await scrolledTo(page)).toBeCloseTo(spot, 1);
  }
});

test("from between two stops, the arrows lead to the stop on either side", async ({ page }) => {
  await startWalk(page);
  await scrollToProgress(page, 2.6);
  await page.getByRole("button", { name: "Previous stop" }).click();
  await atStop(page, "eoraptor");
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(2, 2);
  await scrollToProgress(page, 2.4);
  await page.getByRole("button", { name: "Next stop" }).click();
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(3, 2);
  await scrollToProgress(page, 0.4);
  await expect(page.getByRole("button", { name: "Previous stop" })).toBeEnabled();
});

test("pressing Next twice quickly goes two stops on", async ({ page }) => {
  await startWalk(page);
  const next = page.getByRole("button", { name: "Next stop" });
  await next.click();
  await next.click();
  await atStop(page, "eoraptor");
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(2, 2);
});

test("the footer can be reached and stays put", async ({ page }) => {
  await startWalk(page, "#birds");
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(1500);
  await expect(page.getByRole("contentinfo")).toBeInViewport({ ratio: 0.95 });
});

test("the distance reaches exactly one mile at the impact", async ({ page }) => {
  await startWalk(page);
  await scrollToProgress(page, 12);
  await expect(readout(page)).toContainText("66 million years ago");
  await expect(readout(page)).toContainText("1.00 mile");
});

test("after the impact, the birds get a scene of their own past the end of the mile", async ({ page }) => {
  await startWalk(page, "#impact");
  await expect(readout(page)).toContainText("Cretaceous");
  await page.getByRole("button", { name: "Next stop" }).click();
  await atStop(page, "birds");
  await expect(readout(page)).toContainText("62.5 million years ago");
  await expect(readout(page)).toContainText("Paleogene 1.02 miles walked");
  await expect.poll(() => captionOffset(page, "The survivors")).toBe(0);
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
  await scrollToProgress(page, 13);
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
  await page.getByRole("link", { name: /^Back to the walk/ }).click();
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
  await startWalk(page, "#birds");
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

test.describe("coming back to the walk", () => {
  test("from a dossier, to the same stop, with no errors on the way", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await startWalk(page, "#velociraptor");
    await page.getByRole("link", { name: "Protoceratops" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Protoceratops" })).toBeVisible();
    await page.getByRole("link", { name: /^Back to the walk/ }).click();
    await atStop(page, "velociraptor");
    await expect.poll(() => scrolledTo(page)).toBeCloseTo(10, 1);
    expect(errors).toEqual([]);
  });

  test("after wandering through other pages, to the exact spot between two stops", async ({ page }) => {
    await startWalk(page);
    await scrollToProgress(page, 5.4);
    await page.getByRole("link", { name: "Dossiers" }).click();
    await page.getByRole("link", { name: /^Triceratops/ }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Triceratops" })).toBeVisible();
    await page.getByRole("link", { name: /^Back to the walk/ }).click();
    await expect(stage(page)).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(1500);
    expect(await scrolledTo(page)).toBeCloseTo(5.4, 1);
  });

  test("with the browser's own Back button, to the exact spot", async ({ page }) => {
    await startWalk(page);
    await scrollToProgress(page, 5.4);
    await page.getByRole("link", { name: "Dossiers" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dinosaur dossiers");
    await page.goBack();
    await expect(stage(page)).toHaveAttribute("data-ready", "true");
    await page.waitForTimeout(1500);
    expect(await scrolledTo(page)).toBeCloseTo(5.4, 1);
  });

  test("someone who never walked isn't told to go back", async ({ page }) => {
    await page.goto("/dinosaurs/velociraptor");
    await expect(page.getByRole("link", { name: "See it on the walk" })).toBeVisible();
    await expect(page.getByRole("link", { name: /^Back to the walk/ })).toHaveCount(0);
  });
});
