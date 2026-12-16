import { BufferGeometry, Color, Float32BufferAttribute } from "three";
import { biomeAt, type Biome } from "./biomes";
import { noise } from "./mesh";

/** Distance between stops, in scene units. */
export const SPACING = 44;
const MARGIN = 120;

const blended = new Map<number, Biome>();

/** Blending is slow and neighbors barely differ, so each quarter unit is blended once. */
function biomeNear(x: number) {
  const key = Math.round(x * 4);
  const biome = blended.get(key) ?? biomeAt(key / 4 / SPACING);
  blended.set(key, biome);
  return biome;
}

const smooth = (low: number, high: number, x: number) => {
  const t = Math.min(Math.max((x - low) / (high - low), 0), 1);
  return t * t * (3 - 2 * t);
};

/** Smooth 2D noise from 0 to 1. */
function rolling(x: number, z: number) {
  const [ix, iz] = [Math.floor(x), Math.floor(z)];
  const [fx, fz] = [smooth(0, 1, x - ix), smooth(0, 1, z - iz)];
  const at = (a: number, b: number) => noise(a * 57.3 + b * 131.7 + 900);
  const near = at(ix, iz) + (at(ix + 1, iz) - at(ix, iz)) * fx;
  const far = at(ix, iz + 1) + (at(ix + 1, iz + 1) - at(ix, iz + 1)) * fx;
  return near + (far - near) * fz;
}

export function heightAt(x: number, z: number) {
  const biome = biomeNear(x);
  const back = -z;
  const bumps = (rolling(x * 0.45, z * 0.45) - 0.5) * 0.35 * smooth(3, 12, Math.abs(z + 1));
  const hills = smooth(12, 60, back) * biome.hills * rolling(x * 0.055, z * 0.07) ** 1.4;
  const peaks = smooth(58, 112, back) * biome.mountains * (0.25 + rolling(x * 0.07 + 40, z * 0.05) * 0.9 + (rolling(x * 0.21, z * 0.2) - 0.5) * 0.35);
  // Dry land gets the odd pond, wet land a long winding shore.
  const flooded = smooth(0.85 - biome.water, 1.1 - biome.water, rolling(x * 0.05 + 12, z * 0.045) * 0.85);
  const shore = 5 + rolling(x * 0.085 + 70, 3) * 11;
  const basin = flooded * smooth(shore, shore + 6, back) * (1 - smooth(48, 82, back)) * (2.2 + biome.hills);
  return bumps + hills + peaks - basin;
}

const rows = [64, 46, 33, 23, 16, 12, 9, 7, 5, 3.4, 1.8, 0, -1.8, -3.6, -5.4, -7.4, -9.8, -12.8, -16.5, -21, -27, -34, -43, -53, -64, -76, -90, -106, -124];

export function buildLand(stops: number) {
  const positions: number[] = [];
  const colors: number[] = [];
  const end = (stops - 1) * SPACING + MARGIN;
  const step = 2.4;
  const color = new Color();
  const other = new Color();
  let facet = 0;
  for (let x = -MARGIN; x < end; x += step) {
    const biome = biomeNear(x + step / 2);
    for (let r = 0; r < rows.length - 1; r++) {
      const corner = (cx: number, row: number) => {
        // Nudge the grid so it doesn't read as one.
        const jx = cx + (noise(cx * 3.1 + row * 17) - 0.5) * step * 0.7;
        return [jx, heightAt(jx, rows[row]), rows[row]];
      };
      const [a, b, c, d] = [corner(x, r), corner(x + step, r), corner(x + step, r + 1), corner(x, r + 1)];
      const faces = facet % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const face of faces) {
        const patch = rolling(x * 0.16, rows[r] * 0.16);
        const shade = 0.92 + noise(facet++ * 1.7) * 0.16;
        color.set(biome.ground[0]).lerp(other.set(biome.ground[1]), smooth(0.3, 0.7, patch)).multiplyScalar(shade);
        for (const point of face) {
          positions.push(...point);
          colors.push(color.r, color.g, color.b);
        }
      }
    }
  }
  return flat(positions, colors);
}

export function buildWater(stops: number) {
  const positions: number[] = [];
  const colors: number[] = [];
  const end = (stops - 1) * SPACING + MARGIN;
  const step = 5;
  const depths = [-2, -8, -13, -19, -27, -37, -50, -66, -84];
  const color = new Color();
  let facet = 0;
  for (let x = -MARGIN; x < end; x += step) {
    color.set(biomeNear(x + step / 2).sea);
    for (let r = 0; r < depths.length - 1; r++) {
      const corner = (cx: number, row: number) => [cx, -0.42 + (noise(cx * 1.3 + row * 7.7) - 0.5) * 0.16, depths[row]];
      const [a, b, c, d] = [corner(x, r), corner(x + step, r), corner(x + step, r + 1), corner(x, r + 1)];
      for (const face of [[a, b, c], [a, c, d]]) {
        const shade = 0.94 + noise(facet++ * 2.3) * 0.14;
        for (const point of face) {
          positions.push(...point);
          colors.push(color.r * shade, color.g * shade, color.b * shade);
        }
      }
    }
  }
  return flat(positions, colors);
}

function flat(positions: number[], colors: number[]) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}
