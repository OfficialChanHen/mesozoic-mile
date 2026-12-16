export type Point = readonly [x: number, y: number];
export type LngLat = readonly [lng: number, lat: number];
export const continents = ["North America", "South America", "Europe", "Africa", "Asia", "Australia", "Antarctica"] as const;
export type Continent = (typeof continents)[number];

// The Equal Earth projection, which shows every continent at its true share of the world.
const [A1, A2, A3, A4] = [1.340264, -0.081106, 0.000893, 0.003796];
const ROOT = Math.sqrt(3) / 2;
const rise = (t: number) => t * (A1 + A2 * t ** 2 + t ** 6 * (A3 + A4 * t ** 2));
const widen = (t: number) => ROOT * (A1 + 3 * A2 * t ** 2 + t ** 6 * (7 * A3 + 9 * A4 * t ** 2));
const radians = Math.PI / 180;
const TOP = rise(Math.asin(ROOT));
const SIDE = Math.PI / widen(0);

export const MAP = { width: 1000, height: Math.round((1000 * TOP) / SIDE) };
const SCALE = MAP.width / 2 / SIDE;

export function project([lng, lat]: LngLat): Point {
  const t = Math.asin(ROOT * Math.sin(lat * radians));
  return [MAP.width / 2 + ((lng * radians * Math.cos(t)) / widen(t)) * SCALE, MAP.height / 2 - rise(t) * SCALE];
}

/** The place at a point on the map, or null past the edge of the world. */
export function unproject([x, y]: Point): LngLat | null {
  const up = (MAP.height / 2 - y) / SCALE;
  if (Math.abs(up) > TOP) return null;
  let [low, high] = [-Math.asin(ROOT), Math.asin(ROOT)];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (rise(middle) < up) low = middle;
    else high = middle;
  }
  const lng = (((x - MAP.width / 2) / SCALE) * widen(low)) / Math.cos(low) / radians;
  return Math.abs(lng) > 180 ? null : [lng, Math.asin(Math.sin(low) / ROOT) / radians];
}

/** The past is mapped every 5 million years. This is the map nearest the middle of an animal's time. */
export const mapDate = ({ from, to }: { from: number; to: number }) => Math.round((from + to) / 10) * 5;

/** Rough borders between continents, good enough for fossil sites and a map this small. */
export function continentOf([lng, lat]: LngLat): Continent {
  if (lat < -60) return "Antarctica";
  if (lng < -168 && lat > 60) return "Asia";
  if (lng < -25 || (lng < -12 && lat > 67)) return lat > 13 || (lng < -77 && lat > 7.4) ? "North America" : "South America";
  if ((lng > 112 && lat < -10) || (lng > 130 && lat < 0)) return "Australia";
  const southOfMediterranean = lat < 35.5 || (lng > -2 && lng < 11.5 && lat < 37.4);
  const westOfRedSea = lng < 33 || (lng < 43.3 && lat < 28 - (lng - 33) * 1.5) || (lng < 52 && lat < 12);
  if (southOfMediterranean && westOfRedSea) return "Africa";
  const turkey = lng > 26 && lat < 41.2;
  const caucasus = lng > 39 && lat < 43;
  const steppe = lng > 49 && lat < 51;
  return lng < 60 && lat > 35 && !turkey && !caucasus && !steppe ? "Europe" : "Asia";
}
