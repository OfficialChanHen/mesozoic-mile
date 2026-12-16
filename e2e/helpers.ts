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

/** Puts the page at a point on the walk, measured in stops. Snapping is off so halfway points hold still. */
export async function scrollToProgress(page: Page, progress: number) {
  await page.evaluate(
    ([p, count]) => {
      document.documentElement.style.scrollSnapType = "none";
      const walk = document.querySelector<HTMLElement>("[data-walk]")!;
      scrollTo({ top: walk.offsetTop + (walk.offsetHeight / count) * p, behavior: "instant" });
    },
    [progress, stops.length],
  );
}

/** Where a stop's caption sits, in screen widths from the middle. */
export const captionOffset = (page: Page, title: string) =>
  page.getByRole("heading", { name: title }).evaluate((el) => Math.round((el.closest("li")!.getBoundingClientRect().left / innerWidth) * 100) / 100);
