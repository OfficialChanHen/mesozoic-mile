import { expect, test, type Page } from "@playwright/test";
import { stops } from "../src/data/stops";
import { atStop, pages, scrollToProgress, startWalk } from "./helpers";

const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Links inside a sentence are exempt, as in WCAG 2.5.8. */
const smallTargets = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a, button")]
      .filter((el) => el.checkVisibility() && !el.closest("p, dd"))
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ el, box }) => !el.classList.contains("skip") && (box.height < 43.5 || box.width < 43.5))
      .map(({ el, box }) => `${el.getAttribute("aria-label") ?? el.textContent} (${Math.round(box.width)}x${Math.round(box.height)})`),
  );

for (const path of pages) {
  test(`${path} never scrolls sideways and has finger-sized controls`, async ({ page }) => {
    await page.goto(path);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(await smallTargets(page)).toEqual([]);
  });
}

test("no caption is cut off at any stop", async ({ page, viewport }) => {
  await startWalk(page);
  for (const [i, stop] of stops.entries()) {
    await scrollToProgress(page, i);
    await atStop(page, stop.id);
    const bottom = await page.getByRole("heading", { name: stop.title }).evaluate((el) => {
      const items = [...el.closest("li")!.querySelectorAll("h1, h2, p, a")];
      return Math.max(...items.map((item) => item.getBoundingClientRect().bottom));
    });
    expect(bottom, stop.id).toBeLessThanOrEqual(viewport!.height);
  }
});

test("the list of stops fits the screen", async ({ page }) => {
  await startWalk(page);
  await page.getByRole("button", { name: "All stops" }).click();
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  expect(await smallTargets(page)).toEqual([]);
});
