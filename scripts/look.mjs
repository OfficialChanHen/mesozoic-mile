// Saves a picture of every stop and page, for checking by eye: npm run look -- phone light
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const [size = "phone", colorScheme = "light", base = "http://localhost:3124"] = process.argv.slice(2);
const viewports = { small: [320, 568], phone: [390, 664], tablet: [768, 1024], desktop: [1280, 800], sideways: [844, 390] };
const [width, height] = viewports[size];
const out = `test-results/look/${size}-${colorScheme}`;
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width, height }, colorScheme });
await page.goto(base);
await page.locator('[data-scene="ready"]').waitFor();
const stops = await page.locator(".mark").evaluateAll((marks) => marks.map((mark) => mark.id));
for (const [i, stop] of stops.entries()) {
  await page.evaluate((index) => scrollTo({ top: document.querySelectorAll(".mark")[index].offsetTop, behavior: "instant" }), i);
  await page.locator(`[data-stop="${stop}"]`).waitFor();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${String(i).padStart(2, "0")}-${stop}.png` });
}
for (const path of ["dinosaurs", "dinosaurs?place=Africa", "dinosaurs/tyrannosaurus", "dinosaurs/archaeopteryx", "dinosaurs/tsidiiyazhi", "about", "privacy", "nowhere"]) {
  await page.goto(`${base}/${path}`);
  await page.screenshot({ path: `${out}/page-${path.replace(/\W/g, "-")}.png`, fullPage: true });
}
await browser.close();
