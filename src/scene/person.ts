import { Color } from "three";
import { Facets } from "./mesh";

/** A 1.8-unit-tall person for size comparisons, cut from the same facets as the animals. */
export function buildPerson() {
  const mesh = new Facets();
  const [shirt, trousers, skin, hair] = ["#d8603a", "#2f4653", "#a9775a", "#2b211c"].map((hex) => new Color(hex));
  for (const side of [-1, 1]) {
    mesh.tube([{ at: [side * 0.12, 0.92, side * 0.09], ry: 0.09, rz: 0.09 }, { at: [side * 0.16, 0.48, side * 0.09], ry: 0.065, rz: 0.065 }, { at: [side * 0.2, 0.04, side * 0.09], ry: 0.05, rz: 0.05 }], 6, () => trousers);
    mesh.tube([{ at: [side * 0.18, 0.04, side * 0.09], ry: 0.045, rz: 0.05 }, { at: [side * 0.2 + 0.2, 0.03, side * 0.1], ry: 0.03, rz: 0.04 }], 5, () => hair);
    mesh.tube([{ at: [0, 1.42, side * 0.2], ry: 0.06, rz: 0.06 }, { at: [-side * 0.1, 1.14, side * 0.26], ry: 0.045, rz: 0.045 }, { at: [-side * 0.1 + 0.1, 0.88, side * 0.26], ry: 0.035, rz: 0.035 }], 6, (t) => (t < 0.5 ? shirt : skin));
  }
  mesh.tube([{ at: [0, 0.8, 0], ry: 0.14, rz: 0.15 }, { at: [0, 0.98, 0], ry: 0.135, rz: 0.17 }], 8, () => trousers);
  mesh.tube([{ at: [0, 0.95, 0], ry: 0.13, rz: 0.17 }, { at: [0, 1.2, 0], ry: 0.13, rz: 0.17 }, { at: [0, 1.44, 0], ry: 0.12, rz: 0.21 }, { at: [0, 1.52, 0], ry: 0.06, rz: 0.07 }], 8, () => shirt);
  mesh.tube([{ at: [0.02, 1.5, 0], ry: 0.055, rz: 0.055 }, { at: [0.03, 1.6, 0], ry: 0.095, rz: 0.08 }, { at: [0.02, 1.72, 0], ry: 0.1, rz: 0.085 }, { at: [0, 1.8, 0], ry: 0.05, rz: 0.05 }], 8, (t) => (t > 0.6 ? hair : skin));
  return mesh.build();
}
