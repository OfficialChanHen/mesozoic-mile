import { expect, type Page } from "@playwright/test";
import { dossiers } from "../src/data/dossiers";
import { stops } from "../src/data/stops";

export const infoPages = ["/dinosaurs", "/about", "/privacy", "/terms", "/no-such-page"];
export const pages = ["/", ...infoPages, ...dossiers.map((d) => `/dinosaurs/${d.slug}`)];

export const stage = (page: Page) => page.getByTestId("stage");
export const readout = (page: Page) => page.getByTestId("readout");

/** Opens the walk and waits until it answers to scrolling. */
export async function startWalk(page: Page, hash = "") {
  await page.goto(`/${hash}`);
  await expect(stage(page)).toHaveAttribute("data-ready", "true");
}

export const atStop = (page: Page, id: string) => expect(stage(page)).toHaveAttribute("data-stop", id);

/** Puts the page at a point on the walk, measured in stops. */
export async function scrollToProgress(page: Page, progress: number) {
  await page.evaluate(
    ([p, count]) => {
      const walk = document.querySelector<HTMLElement>("[data-walk]")!;
      scrollTo({ top: walk.offsetTop + (walk.offsetHeight / count) * p, behavior: "instant" });
    },
    [progress, stops.length],
  );
}

/** Where the page is scrolled to, measured in stops. */
export const scrolledTo = (page: Page) =>
  page.evaluate((count) => {
    const walk = document.querySelector<HTMLElement>("[data-walk]")!;
    return (scrollY - walk.offsetTop) / (walk.offsetHeight / count);
  }, stops.length);

/** How far a stop's title has swiped from its place, in caption widths. Over 1 is out of sight. */
export const captionOffset = (page: Page, title: string) =>
  page.getByRole("heading", { name: title }).evaluate((el) => {
    const shift = new DOMMatrix(getComputedStyle(el.closest(".caption-title")!).transform).m41;
    return Math.round((shift / el.closest(".captions")!.clientWidth) * 100) / 100;
  });
