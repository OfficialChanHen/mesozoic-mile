// Renders the 3D models to the still pictures used by the dossiers.
// To redo only some: npm run plates -- plates/iguanodon stills/
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const root = new URL("..", import.meta.url);
const bundle = await build({
  entryPoints: [fileURLToPath(new URL("scripts/plate-entry.ts", root))],
  bundle: true,
  write: false,
  alias: { "@": fileURLToPath(new URL("src", root)) },
});

const wanted = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error));
await page.addScriptTag({ content: bundle.outputFiles[0].text });
const font = await readFile(new URL("assets/fonts/NationalPark.ttf", root), "base64");
await page.evaluate(async (data) => {
  const face = new FontFace("Sign", `url(data:font/ttf;base64,${data})`, { weight: "200 800" });
  document.fonts.add(await face.load());
}, font);
for (const name of await page.evaluate(() => Object.keys(window.shots))) {
  if (wanted.length && !wanted.some((start) => name.startsWith(start))) continue;
  const url = await page.evaluate((shot) => window.shots[shot](), name);
  const file = fileURLToPath(new URL(`public/${name.includes(".") ? name : `${name}.webp`}`, root));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
