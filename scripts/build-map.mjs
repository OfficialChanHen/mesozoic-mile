// Draws public/map.svg: the world's land as card triangles, one group per continent.
// The coastline comes from Natural Earth, which is in the public domain.
import { writeFile } from "node:fs/promises";
import { continentOf, continents, MAP, unproject } from "../src/lib/map.ts";
import { noise } from "../src/lib/noise.ts";

const SOURCE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson";
const { features } = await (await fetch(SOURCE)).json();
const rings = features.flatMap(({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates)).map(([outline]) => outline);

const inside = ([x, y], ring) => ring.reduce((hit, [ax, ay], i) => {
  const [bx, by] = ring.at(i - 1);
  return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
}, false);

const SIDE = 10;
const RISE = SIDE * Math.sqrt(0.75);
/** Facets come in three shades, like the models. */
const SHADES = [1, 0.86, 0.72];
const land = Object.fromEntries(continents.map((name) => [name, SHADES.map(() => "")]));
const short = (n) => String(Math.round(n * 10) / 10);

for (let row = 0; row * RISE < MAP.height; row++)
  for (let k = 0; k * (SIDE / 2) < MAP.width; k++) {
    const up = (row + k) % 2 === 0;
    const [left, top] = [k * (SIDE / 2), row * RISE];
    const place = unproject([left + SIDE / 2, top + RISE * (up ? 2 / 3 : 1 / 3)]);
    if (!place || !rings.some((ring) => inside(place, ring))) continue;
    const shade = Math.floor(noise(row * 311 + k) * SHADES.length);
    land[continentOf(place)][shade] += `M${short(left)} ${short(up ? top + RISE : top)}h${SIDE}l${-SIDE / 2} ${short(up ? -RISE : RISE)}z`;
  }

const groups = continents.map((name) => `<g id="${name.toLowerCase().replace(" ", "-")}">${land[name].map((d, i) => `<path opacity="${SHADES[i]}" d="${d}"/>`).join("")}</g>`);
await writeFile(new URL("../public/map.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP.width} ${MAP.height}" fill="currentColor">${groups.join("")}</svg>\n`);
