import { Color, type BufferGeometry } from "three";
import type { Plant } from "./biomes";
import { Facets, noise, type P3 } from "./mesh";

const color = (hex: string) => new Color(hex);

/** A rough ball of facets. */
function lump(mesh: Facets, [x, y, z]: P3, wide: number, high: number, paint: Color, sides = 6) {
  mesh.tube(
    [0.12, 0.85, 1, 0.6, 0.1].map((size, i) => ({ at: [x + (noise(i + x * 9) - 0.5) * wide * 0.25, y + (i / 4 - 0.5) * high, z], ry: size * wide * 0.5, rz: size * wide * 0.5 })),
    sides,
    () => paint,
    0.14,
  );
}

/** Long leaves that rise and droop around a point. */
function fronds(mesh: Facets, y: number, count: number, length: number, rise: number, droop: number, width: number, paint: Color) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + noise(i + y) * 0.5;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const reach = length * (0.82 + noise(i * 3 + y) * 0.3);
    const mid: P3 = [c * reach * 0.5, y + rise, s * reach * 0.5];
    const tip: P3 = [c * reach, y + rise - droop, s * reach];
    const [wx, wz] = [-s * width, c * width];
    mesh.tri([0, y, 0], [mid[0] + wx, mid[1] - width * 0.4, mid[2] + wz], mid, paint, 0.16);
    mesh.tri([0, y, 0], mid, [mid[0] - wx, mid[1] - width * 0.4, mid[2] - wz], paint, 0.16);
    mesh.tri([mid[0] + wx, mid[1] - width * 0.4, mid[2] + wz], tip, mid, paint, 0.16);
    mesh.tri(mid, tip, [mid[0] - wx, mid[1] - width * 0.4, mid[2] - wz], paint, 0.16);
  }
}

const trunk = (mesh: Facets, height: number, radius: number, paint: Color, sides = 5) =>
  mesh.tube([{ at: [0, -0.3, 0], ry: radius, rz: radius }, { at: [0, height, 0], ry: radius * 0.6, rz: radius * 0.6 }], sides, () => paint);

const bark = "#6b4c35";

const builders: Record<Plant, (mesh: Facets) => void> = {
  fern: (mesh) => fronds(mesh, 0, 8, 0.95, 0.55, 0.34, 0.14, color("#5d8a3a")),
  cycad: (mesh) => {
    trunk(mesh, 0.9, 0.3, color("#7a5a3c"), 6);
    fronds(mesh, 0.85, 11, 1.7, 0.85, 0.75, 0.17, color("#4f7d3c"));
  },
  treeFern: (mesh) => {
    trunk(mesh, 3.6, 0.2, color(bark));
    fronds(mesh, 3.5, 11, 2.2, 0.6, 0.9, 0.24, color("#4a8440"));
  },
  horsetail: (mesh) => {
    trunk(mesh, 2.8, 0.09, color("#7d8c45"), 4);
    for (let i = 0; i < 5; i++) fronds(mesh, 0.5 + i * 0.5, 5, 0.55 - i * 0.07, 0.22, 0.02, 0.05, color("#6f9440"));
  },
  conifer: (mesh) => {
    trunk(mesh, 2, 0.26, color(bark));
    for (let i = 0; i < 4; i++) mesh.cone([0, 1.1 + i * 1.25, 0], [0, 3.3 + i * 1.35, 0], 1.55 - i * 0.33, 7, color("#3c6644"), 0.14);
  },
  araucaria: (mesh) => {
    trunk(mesh, 9.4, 0.36, color("#74543a"), 6);
    const tiers: [number, number, number][] = [[7.2, 2.6, 0.2], [8.5, 3.8, -0.3], [9.7, 2.7, 0.1]];
    for (const [y, wide, off] of tiers) lump(mesh, [off, y, off * 0.6], wide, 1, color("#47703f"), 8);
  },
  broadleaf: (mesh) => {
    trunk(mesh, 2.8, 0.26, color(bark));
    lump(mesh, [0, 4, 0], 3.2, 2.6, color("#5f8a3c"), 7);
    lump(mesh, [1, 3.4, 0.6], 2, 1.6, color("#6b9644"));
    lump(mesh, [-1, 3.5, -0.4], 2.2, 1.7, color("#557d38"));
  },
  flowers: (mesh) => {
    lump(mesh, [0, 0.5, 0], 1.5, 1.2, color("#4d7a3b"));
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4;
      const ring = 0.35 + noise(i) * 0.36;
      const [x, y, z] = [Math.cos(angle) * ring, 0.78 + (0.72 - ring) * 0.5, Math.sin(angle) * ring];
      mesh.cone([x * 1.15, y + 0.12, z * 1.15], [x, y - 0.06, z], 0.15, 5, color(i % 3 ? "#f7e9ee" : "#e9a5bd"));
    }
  },
  dead: (mesh) => {
    const wood = color("#55443a");
    mesh.tube([{ at: [0, -0.3, 0], ry: 0.22, rz: 0.22 }, { at: [0.15, 2, 0.05], ry: 0.15, rz: 0.15 }, { at: [0.05, 3.9, -0.1], ry: 0.04, rz: 0.04 }], 5, () => wood);
    const branches: [P3, P3][] = [[[0.12, 1.6, 0], [1.3, 2.7, 0.4]], [[0.12, 2.2, 0], [-0.9, 3.2, -0.4]], [[0.1, 2.8, 0], [0.8, 3.7, -0.5]]];
    for (const [from, to] of branches) mesh.cone(from, to, 0.08, 4, wood);
  },
  rock: (mesh) => lump(mesh, [0, 0.12, 0], 1.3, 0.8, color("#8d8174"), 5),
};

export function buildPlant(kind: Plant): BufferGeometry {
  const mesh = new Facets();
  builders[kind](mesh);
  return mesh.build();
}
