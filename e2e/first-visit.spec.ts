import { expect, test } from "@playwright/test";
import { atStop, readout, stage, startWalk } from "./helpers";

test("a newcomer sees what this is and can start without scrolling", async ({ page, viewport }) => {
  await startWalk(page);
  const seen = [page.getByRole("heading", { level: 1 }), page.getByText("186 million years, laid out as one mile"), page.getByRole("link", { name: "Start walking" }), readout(page)];
  for (const item of seen) {
    await expect(item).toBeVisible();
    const box = (await item.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport!.height);
  }
  await expect(readout(page)).toContainText("251.9 million years ago");
});

test("Start walking leads to the first animal", async ({ page }) => {
  await startWalk(page);
  await page.getByRole("link", { name: "Start walking" }).click();
  await atStop(page, "euparkeria");
  await expect(readout(page)).toContainText("247 million years ago");
});

test("a phone on its side still shows a useful landscape", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await startWalk(page);
  const box = (await page.getByTestId("window").boundingBox())!;
  expect(box.height).toBeGreaterThan(200);
  const start = (await page.getByRole("link", { name: "Start walking" }).boundingBox())!;
  expect(start.y + start.height).toBeLessThanOrEqual(390);
});

test("the landscape gets a real share of the screen", async ({ page, viewport }) => {
  await startWalk(page);
  const box = (await page.getByTestId("window").boundingBox())!;
  expect(box.height / viewport!.height).toBeGreaterThan(0.27);
  await expect(stage(page)).toHaveAttribute("data-scene", "ready", { timeout: 20_000 });
});
