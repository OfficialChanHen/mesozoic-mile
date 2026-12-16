// Draws the land as card triangles: public/map.svg for today, one group per continent,
// and public/then/*.svg for each date the dossiers need. Also moves the fossil sites back in time.
// Today's coastline comes from Natural Earth, which is in the public domain.
// The past comes from the plate model of Merdith and others (2021), CC BY 4.0, through the GPlates Web Service.
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { continentOf, continents, MAP, mapDate, unproject } from "../src/lib/map.ts";
import { noise } from "../src/lib/noise.ts";

const root = new URL("..", import.meta.url);
const TODAY = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson";
const PAST = "https://gws.gplates.org/reconstruct";
const MODEL = "MERDITH2021";

/** The plate service sometimes hangs up halfway, so ask a few times. */
async function load(url, tries = 4) {
  try {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${answer.status} from ${url}`);
    return await answer.json();
  } catch (error) {
    if (tries === 1) throw error;
    await new Promise((done) => setTimeout(done, 3000));
    return load(url, tries - 1);
  }
}

/** The outlines of all land, each with its bounds so most can be skipped quickly. */
const outlines = ({ features }) =>
  features
    .flatMap(({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates))
    .map(([ring]) => ({ ring, low: Math.min(...ring.map(([, y]) => y)), high: Math.max(...ring.map(([, y]) => y)) }));

const inside = ([x, y], { ring, low, high }) =>
  y >= low && y <= high && ring.reduce((hit, [ax, ay], i) => {
    const [bx, by] = ring.at(i - 1);
    return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
  }, false);

const SIDE = 10;
const RISE = SIDE * Math.sqrt(0.75);
/** Facets come in three shades, like the models. */
const SHADES = [1, 0.86, 0.72];
const short = (n) => String(Math.round(n * 10) / 10);

/** Cuts land into triangles and sorts them into named groups. */
function draw(land, names, nameOf) {
  const paths = Object.fromEntries(names.map((name) => [name, SHADES.map(() => "")]));
  for (let row = 0; row * RISE < MAP.height; row++)
    for (let k = 0; k * (SIDE / 2) < MAP.width; k++) {
      const up = (row + k) % 2 === 0;
      const [left, top] = [k * (SIDE / 2), row * RISE];
      const place = unproject([left + SIDE / 2, top + RISE * (up ? 2 / 3 : 1 / 3)]);
      if (!place || !land.some((outline) => inside(place, outline))) continue;
      const shade = Math.floor(noise(row * 311 + k) * SHADES.length);
      paths[nameOf(place)][shade] += `M${short(left)} ${short(up ? top + RISE : top)}h${SIDE}l${-SIDE / 2} ${short(up ? -RISE : RISE)}z`;
    }
  const groups = names.map((name) => `<g id="${name.toLowerCase().replace(" ", "-")}">${paths[name].map((d, i) => `<path opacity="${SHADES[i]}" d="${d}"/>`).join("")}</g>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP.width} ${MAP.height}" fill="currentColor">${groups.join("")}</svg>\n`;
}

await writeFile(new URL("public/map.svg", root), draw(outlines(await load(TODAY)), continents, continentOf));

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("src/data/dossiers.ts", root))],
  bundle: true,
  write: false,
  format: "esm",
  alias: { "@": fileURLToPath(new URL("src", root)) },
});
const { dossiers } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

await rm(new URL("public/then", root), { recursive: true, force: true });
await mkdir(new URL("public/then", root));
const moved = {};
for (const [ma, animals] of Map.groupBy(dossiers, mapDate)) {
  const land = outlines(await load(`${PAST}/coastlines/?time=${ma}&model=${MODEL}`));
  await writeFile(new URL(`public/then/${ma}.svg`, root), draw(land, ["land"], () => "land"));
  const { coordinates } = await load(`${PAST}/reconstruct_points/?points=${animals.flatMap((d) => d.sites).join()}&time=${ma}&model=${MODEL}`);
  for (const { slug, sites } of animals) moved[slug] = { ma, sites: coordinates.splice(0, sites.length).map((site) => site.map((n) => Math.round(n * 10) / 10)) };
  console.log(`${ma} million years ago: ${animals.map((d) => d.slug).join(", ")}`);
}
const lines = Object.keys(moved).sort().map((slug) => `  ${JSON.stringify(slug)}: ${JSON.stringify(moved[slug])}`);
await writeFile(new URL("src/data/ancient-sites.json", root), `{\n${lines.join(",\n")}\n}\n`);
