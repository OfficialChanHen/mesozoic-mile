import { expect, test, type Page } from "@playwright/test";
import { atStop, scrolledTo, scrollToProgress, startWalk } from "./helpers";

test.skip(({ hasTouch }) => !hasTouch, "swiping needs a touch screen");

type Spot = [x: number, y: number];

/** Real touches, so the browser decides what scrolls just as it does for a finger. */
async function finger(page: Page) {
  const session = await page.context().newCDPSession(page);
  const send = (type: "touchStart" | "touchMove" | "touchEnd", spot?: Spot) =>
    session.send("Input.dispatchTouchEvent", { type, touchPoints: spot ? [{ x: spot[0], y: spot[1] }] : [] });
  const drag = async (from: Spot, to: Spot) => {
    await send("touchStart", from);
    for (let i = 1; i <= 10; i++) {
      await send("touchMove", [from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10]);
      await page.waitForTimeout(16);
    }
  };
  const lift = () => send("touchEnd");
  return { drag, lift, swipe: async (from: Spot, to: Spot) => { await drag(from, to); await lift(); } };
}

test("swiping left walks on one stop, and right walks back", async ({ page }) => {
  await startWalk(page);
  const { swipe } = await finger(page);
  await swipe([330, 250], [120, 260]);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(1, 2);
  await atStop(page, "euparkeria");
  await swipe([330, 250], [120, 240]);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(2, 2);
  await swipe([100, 250], [310, 255]);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(1, 2);
});

test("the walk follows the finger, and waits while it's held still", async ({ page }) => {
  await startWalk(page, "#plateosaurus");
  const { drag, lift } = await finger(page);
  await drag([300, 250], [250, 250]);
  await page.waitForTimeout(1200);
  const held = await scrolledTo(page);
  expect(held).toBeGreaterThan(3.05);
  expect(held).toBeLessThan(3.2);
  await lift();
  await expect.poll(() => scrolledTo(page)).toBeGreaterThan(3.2);
  await expect.poll(() => scrolledTo(page)).toBeCloseTo(4, 2);
});

test("a nudge too small to mean anything settles back", async ({ page }) => {
  await startWalk(page, "#plateosaurus");
  const { swipe } = await finger(page);
  await swipe([200, 250], [172, 250]);
  await page.waitForTimeout(1500);
  expect(await scrolledTo(page)).toBeCloseTo(3, 2);
});

test("swiping across a button walks on without pressing it", async ({ page }) => {
  await startWalk(page, "#brachiosaurus");
  const box = (await page.getByRole("link", { name: "Stegosaurus" }).boundingBox())!;
  const y = box.y + box.height / 2;
  const { swipe } = await finger(page);
  await swipe([box.x + box.width / 2, y], [10, y]);
  await expect.poll(() => scrolledTo(page)).toBeGreaterThan(5.9);
  await expect(page).toHaveURL(/\/#/);
});

test("scrolling up and down still works", async ({ page }) => {
  await startWalk(page);
  const { swipe } = await finger(page);
  await swipe([200, 500], [205, 150]);
  await expect.poll(() => scrolledTo(page)).toBeGreaterThan(0.3);
});

test("at the last stop, swiping on stays there", async ({ page }) => {
  await startWalk(page, "#birds");
  const { swipe } = await finger(page);
  await swipe([330, 250], [100, 250]);
  await page.waitForTimeout(1200);
  expect(await scrolledTo(page)).toBeCloseTo(13, 2);
  await scrollToProgress(page, 0);
  await swipe([100, 250], [330, 250]);
  await page.waitForTimeout(1200);
  expect(await scrolledTo(page)).toBeCloseTo(0, 2);
});
