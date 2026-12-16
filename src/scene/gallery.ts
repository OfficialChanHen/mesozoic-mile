import type { Species } from "./creature";
import { species } from "./species";

type Changes = {
  colors: Species["colors"];
  bands?: number;
  /** How deep and wide the body is beside the original. */
  girth?: number;
  head?: Partial<Species["head"]>;
  hind?: Partial<Species["hind"]>;
  fore?: Partial<Species["fore"]>;
  extras?: Species["extras"];
};

/** A close relative: the same build, with its own measurements where they differ. */
const like = (kin: Species, { girth = 1, ...changes }: Changes): Species => ({
  ...kin,
  ...changes,
  spine: kin.spine.map(([x, y, high, wide]) => [x, y, high * girth, wide * girth]),
  head: { ...kin.head, ...changes.head },
  hind: { ...kin.hind, ...changes.hind },
  fore: { ...kin.fore, ...changes.fore },
  extras: changes.extras ?? [],
});

const { allosaurus, brachiosaurus, edmontosaurus, eoraptor, herrerasaurus, iguanodon, liliensternus, plateosaurus, scutellosaurus, stegosaurus, triceratops, tyrannosaurus, velociraptor, archaeopteryx } = species;

const diplodocus: Species = {
  colors: { back: "#71775a", belly: "#cfc6a0", mark: "#4c523c", horn: "#b9a77c" },
  bands: 0,
  spine: [[-5.4, 1.5, 0.015, 0.015], [-4.2, 1.5, 0.04, 0.04], [-2.8, 1.65, 0.13, 0.11], [-1.4, 1.9, 0.33, 0.28], [0, 2, 0.56, 0.47], [1, 1.9, 0.55, 0.47], [1.8, 2.02, 0.36, 0.29], [2.7, 2.45, 0.21, 0.17], [3.7, 2.9, 0.14, 0.12], [4.4, 3.15, 0.11, 0.1]],
  head: { at: [4.4, 3.15], length: 0.52, height: 0.26, width: 0.2, pitch: 0.35, snout: 0.5 },
  hind: { at: [-0.1, 1.85], z: 0.34, radius: 0.17, pose: "pillar" },
  fore: { at: [1.45, 1.6], z: 0.34, radius: 0.14, pose: "pillar" },
  extras: [{ kind: "spikes", from: 0.12, to: 0.9, count: 26, size: 0.13, out: 0 }],
};

const psittacosaurus: Species = {
  // Skin preserved in one fossil was dark brown above and pale below.
  colors: { back: "#6a4a30", belly: "#dcc08c", mark: "#3f2b1c", horn: "#8a6a48" },
  bands: 0,
  spine: [[-5, 2.7, 0.03, 0.03], [-3.5, 2.6, 0.18, 0.15], [-1.8, 2.6, 0.42, 0.34], [0, 2.7, 0.76, 0.62], [1.1, 2.65, 0.74, 0.6], [2, 2.95, 0.48, 0.4], [2.6, 3.5, 0.36, 0.3]],
  head: { at: [2.65, 3.55], length: 1.35, height: 1.12, width: 0.86, pitch: 0.2, snout: 0.78, beak: true },
  hind: { at: [0, 2.55], z: 0.44, radius: 0.24, pose: "bird" },
  fore: { at: [1.95, 2.5], z: 0.44, radius: 0.12, pose: "arm", reach: 1.2 },
  extras: [
    { kind: "spikes", from: 0.06, to: 0.34, count: 14, size: 0.75, out: 0, radius: 0.025 },
    { kind: "headSpike", from: [0.2, -0.1, 0.4], to: [0.06, -0.24, 0.82], radius: 0.16 },
  ],
};

/** Animals with a dossier but no place on the walk. Kept apart so the walk doesn't load them. */
export const gallery: Record<string, Species> = {
  // Triassic
  coelophysis: like(liliensternus, { colors: { back: "#8d7444", belly: "#e4d3a2", mark: "#3f3a24" }, bands: 12, girth: 0.82, head: { length: 1.25, height: 0.42 } }),
  staurikosaurus: like(herrerasaurus, { colors: { back: "#7b4a34", belly: "#e0c094", mark: "#2c1c16" }, bands: 6, girth: 0.82, head: { length: 1.1, height: 0.52 } }),
  riojasaurus: like(plateosaurus, { colors: { back: "#8a6247", belly: "#d9c19a", mark: "#54392a" }, bands: 5, girth: 1.2, fore: { pose: "pillar", at: [1.8, 2.5], radius: 0.24 }, hind: { pose: "pillar", radius: 0.3 } }),
  thecodontosaurus: like(eoraptor, { colors: { back: "#5d7a56", belly: "#dcd6a8", mark: "#2f4630" }, bands: 6, girth: 1.08, head: { length: 0.85, height: 0.44, snout: 0.6 } }),
  // Jurassic
  massospondylus: like(plateosaurus, { colors: { back: "#a07a4a", belly: "#e6d4a6", mark: "#5d4528" }, bands: 10, girth: 0.78, head: { length: 0.7, height: 0.36 }, fore: { radius: 0.14 } }),
  cryolophosaurus: like(allosaurus, {
    colors: { back: "#46545a", belly: "#cfc8b2", mark: "#b4482f", horn: "#b4482f" }, bands: 0, girth: 0.86, head: { height: 0.66 },
    // A crest that fans across the head, not along it.
    extras: [{ kind: "headPlate", across: 0.34, outline: [[-0.4, 0.32], [-0.78, 0.86], [-0.42, 1.16], [0, 1.24], [0.42, 1.16], [0.78, 0.86], [0.4, 0.32]] }],
  }),
  heterodontosaurus: like(scutellosaurus, {
    colors: { back: "#7c5636", belly: "#e6cf9e", mark: "#4a3220", horn: "#5d4630" }, bands: 5, head: { length: 1.15, height: 0.62 }, fore: { reach: 1.45 },
    extras: [{ kind: "spikes", from: 0.2, to: 0.85, count: 22, size: 0.34, out: 0, radius: 0.025 }],
  }),
  scelidosaurus: {
    colors: { back: "#5c6544", belly: "#cabf92", mark: "#3c4330", horn: "#a89a70" },
    bands: 0,
    spine: [[-5.2, 1.6, 0.03, 0.03], [-3.7, 1.75, 0.17, 0.16], [-2, 2, 0.38, 0.38], [-0.4, 2.15, 0.72, 0.72], [1, 1.95, 0.7, 0.68], [2.1, 1.8, 0.44, 0.42], [2.9, 1.9, 0.28, 0.26], [3.4, 2.05, 0.24, 0.23]],
    head: { at: [3.4, 2.05], length: 0.95, height: 0.5, width: 0.44, pitch: 0.18, snout: 0.5, beak: true },
    hind: { at: [-0.5, 1.95], z: 0.52, radius: 0.26, pose: "pillar" },
    fore: { at: [1.8, 1.6], z: 0.5, radius: 0.2, pose: "pillar" },
    extras: [0.1, 0.45, 0.8].map((out) => ({ kind: "spikes", from: 0.08, to: 0.94, count: 18, size: 0.2, out, radius: 0.1 }) as const),
  },
  megalosaurus: like(allosaurus, { colors: { back: "#5d5a3a", belly: "#d4c795", mark: "#34321f" }, bands: 7, girth: 1.06, head: { height: 0.72, length: 1.45, snout: 0.55 }, fore: { radius: 0.17 } }),
  kentrosaurus: like(stegosaurus, {
    colors: { back: "#8a6f3f", belly: "#dcc88e", mark: "#5c3f24", horn: "#e2d5ad" }, bands: 0, girth: 0.88,
    extras: [{ kind: "plates", from: 0.58, to: 0.97, size: 0.6 }, { kind: "spikes", from: 0.06, to: 0.5, count: 6, size: 1.25, out: 0.28, radius: 0.11 }, { kind: "spikes", from: 0.72, to: 0.72, count: 1, size: 1.2, out: 0.98, radius: 0.13 }],
  }),
  giraffatitan: like(brachiosaurus, { colors: { back: "#8c7a5c", belly: "#dacba4", mark: "#5d4f3a" }, bands: 7, girth: 0.88, head: { height: 0.5 } }),
  diplodocus,
  apatosaurus: {
    ...like(diplodocus, { colors: { back: "#6c5b4c", belly: "#c9b798", mark: "#463a30" }, hind: { radius: 0.22, z: 0.42 }, fore: { radius: 0.19, z: 0.42 } }),
    spine: [[-5.3, 1.6, 0.015, 0.015], [-4, 1.65, 0.05, 0.05], [-2.7, 1.8, 0.17, 0.15], [-1.3, 2.1, 0.44, 0.38], [0.1, 2.25, 0.74, 0.62], [1.1, 2.1, 0.72, 0.62], [1.9, 2.3, 0.52, 0.48], [2.8, 2.85, 0.38, 0.4], [3.7, 3.4, 0.26, 0.28], [4.3, 3.65, 0.16, 0.17]],
    head: { at: [4.3, 3.65], length: 0.52, height: 0.28, width: 0.22, pitch: 0.35, snout: 0.5 },
  },
  ceratosaurus: like(allosaurus, {
    colors: { back: "#9a4b2c", belly: "#e0c493", mark: "#3a2318", horn: "#d8b98a" }, bands: 11, girth: 0.92, fore: { reach: 0.75, radius: 0.1 }, head: { height: 0.82, length: 1.42 },
    extras: [{ kind: "headSpike", from: [0.8, 0.12, 0], to: [0.74, 0.82, 0], radius: 0.17 }, { kind: "crests", size: 0.2 }],
  }),
  compsognathus: like(eoraptor, { colors: { back: "#5f6a3c", belly: "#e3d8a5", mark: "#333a20" }, bands: 14, girth: 0.86, head: { length: 1.05, height: 0.4 }, fore: { reach: 0.95, radius: 0.07 } }),
  mamenchisaurus: {
    ...like(diplodocus, { colors: { back: "#7f7a4c", belly: "#d8cf9f", mark: "#565232" }, hind: { at: [-0.4, 1.7] }, fore: { at: [0.8, 1.65] } }),
    spine: [[-4.2, 1.35, 0.02, 0.02], [-2.9, 1.5, 0.1, 0.08], [-1.6, 1.7, 0.3, 0.25], [-0.5, 1.85, 0.52, 0.44], [0.4, 1.9, 0.5, 0.42], [1, 2.2, 0.32, 0.26], [2, 3, 0.18, 0.15], [3.2, 4, 0.13, 0.11], [4.3, 4.85, 0.1, 0.09], [4.9, 5.25, 0.09, 0.08]],
    head: { at: [4.9, 5.25], length: 0.46, height: 0.26, width: 0.19, pitch: 0.3, snout: 0.55 },
  },
  guanlong: like(liliensternus, {
    colors: { back: "#3f5d58", belly: "#d9cfa8", mark: "#c65a32" }, bands: 0, girth: 1.02, head: { height: 0.56 }, fore: { reach: 1.3 },
    extras: [{ kind: "headPlate", outline: [[0.1, 0.36], [0.06, 0.8], [0.3, 1.2], [0.62, 1.05], [0.86, 0.34], [0.9, 0.14]] }, { kind: "tailFan", size: 0.6, length: 0.4 }],
  }),
  // Cretaceous
  psittacosaurus,
  baryonyx: like(allosaurus, { colors: { back: "#58706a", belly: "#d3cda6", mark: "#34463f" }, bands: 8, girth: 0.92, head: { length: 1.72, height: 0.54, width: 0.36, snout: 0.36 }, fore: { reach: 1.5, radius: 0.18 }, extras: [{ kind: "headSpike", from: [0.36, 0.36, 0], to: [0.28, 0.66, 0], radius: 0.07 }] }),
  suchomimus: like(allosaurus, { colors: { back: "#7d7a48", belly: "#ded3a0", mark: "#a0522d" }, bands: 0, girth: 0.94, head: { length: 1.85, height: 0.54, width: 0.36, snout: 0.34 }, fore: { reach: 1.5, radius: 0.18 }, extras: [{ kind: "sail", from: 0.3, to: 0.82, height: 0.62 }] }),
  deinonychus: like(velociraptor, { colors: { back: "#5d5348", belly: "#ddd2ba", mark: "#2c2722", horn: "#2c2620" }, bands: 6, girth: 1.08, head: { height: 0.6, snout: 0.5 }, extras: [{ kind: "wings", size: 1.7 }, { kind: "tailFan", size: 1, length: 0.26 }] }),
  utahraptor: like(velociraptor, { colors: { back: "#7d3f2a", belly: "#e2cba4", mark: "#2f1c16", horn: "#2c2620" }, bands: 9, girth: 1.34, head: { length: 1.4, height: 0.74, width: 0.48, snout: 0.55 }, hind: { radius: 0.26 }, extras: [{ kind: "wings", size: 1.35 }, { kind: "tailFan", size: 0.85, length: 0.18 }] }),
  // Its feathers held traces of a glossy, crow-like black.
  microraptor: like(archaeopteryx, { colors: { back: "#1d2433", belly: "#3a4356", mark: "#3f5a78", horn: "#2a2724" }, girth: 0.86, head: { height: 0.6 }, extras: [{ kind: "wings", size: 2.8 }, { kind: "legWings", size: 1.7 }, { kind: "tailFan", size: 1.25, length: 0.26 }] }),
  // Traces of pigment show ginger feathers and a banded tail.
  sinosauropteryx: like(eoraptor, { colors: { back: "#a8582c", belly: "#efd9b2", mark: "#f3e6cb" }, bands: 11, girth: 0.92, head: { length: 1.1, height: 0.48 }, fore: { reach: 0.8, radius: 0.09 } }),
  acrocanthosaurus: like(allosaurus, { colors: { back: "#6b5238", belly: "#dac79a", mark: "#8f3d24" }, bands: 0, girth: 1.04, head: { length: 1.5, height: 0.84 }, extras: [{ kind: "sail", from: 0.16, to: 0.97, height: 0.62 }] }),
  giganotosaurus: like(allosaurus, { colors: { back: "#4f5a4a", belly: "#cfc59c", mark: "#2d352b" }, bands: 12, girth: 1.14, head: { length: 1.65, height: 0.88, width: 0.5 }, fore: { reach: 0.85 }, extras: [{ kind: "crests", size: 0.08 }] }),
  argentinosaurus: {
    ...like(diplodocus, { colors: { back: "#7a6f60", belly: "#cbbd9e", mark: "#544b40" }, hind: { at: [-0.6, 2], radius: 0.28, z: 0.52 }, fore: { at: [1.3, 2], radius: 0.24, z: 0.52 }, extras: [{ kind: "scutes", size: 0.08 }] }),
    spine: [[-4.9, 1.4, 0.03, 0.03], [-3.5, 1.7, 0.15, 0.13], [-2, 2.2, 0.42, 0.36], [-0.6, 2.5, 0.84, 0.72], [0.7, 2.6, 0.92, 0.8], [1.6, 2.85, 0.66, 0.52], [2.5, 3.5, 0.36, 0.3], [3.5, 4.35, 0.23, 0.19], [4.2, 4.9, 0.17, 0.15]],
    head: { at: [4.2, 4.9], length: 0.56, height: 0.34, width: 0.26, pitch: 0.28, snout: 0.6 },
  },
  carnotaurus: like(allosaurus, {
    colors: { back: "#8c3f2c", belly: "#ddb98a", mark: "#4a2118", horn: "#3a2a22" }, bands: 0, girth: 0.92, head: { length: 1.08, height: 0.92, snout: 0.85 }, fore: { reach: 0.34, radius: 0.1 },
    extras: [{ kind: "headSpike", from: [0.2, 0.4, 0.3], to: [0.18, 0.85, 0.95], radius: 0.16 }, { kind: "scutes", size: 0.12 }],
  }),
  amargasaurus: {
    ...like(diplodocus, { colors: { back: "#86603c", belly: "#dfc798", mark: "#57391f", horn: "#c48a4a" }, hind: { at: [-0.5, 2.15], radius: 0.24, z: 0.44 }, fore: { at: [1.3, 1.9], radius: 0.2, z: 0.44 }, extras: [{ kind: "spikes", from: 0.6, to: 0.97, count: 9, size: 0.95, out: 0.12, radius: 0.06 }, { kind: "spikes", from: 0.28, to: 0.56, count: 6, size: 0.4, out: 0, radius: 0.1 }] }),
    spine: [[-5, 1.8, 0.02, 0.02], [-3.6, 1.95, 0.12, 0.1], [-2, 2.2, 0.34, 0.29], [-0.5, 2.45, 0.7, 0.58], [0.8, 2.3, 0.72, 0.6], [1.7, 2.45, 0.45, 0.36], [2.6, 2.9, 0.24, 0.2], [3.4, 3.3, 0.17, 0.14], [3.9, 3.5, 0.14, 0.12]],
    head: { at: [3.9, 3.5], length: 0.66, height: 0.32, width: 0.26, pitch: 0.4, snout: 0.5 },
  },
  carcharodontosaurus: like(allosaurus, { colors: { back: "#9b7648", belly: "#e6d2a2", mark: "#4f3a22" }, bands: 8, girth: 1.12, head: { length: 1.7, height: 0.82, snout: 0.5 }, fore: { reach: 0.9 }, extras: [{ kind: "crests", size: 0.1 }] }),
  ouranosaurus: like(iguanodon, { colors: { back: "#94703c", belly: "#e4d09c", mark: "#a94f2a" }, bands: 0, girth: 0.88, head: { length: 1.45, height: 0.62, snout: 0.6 }, extras: [{ kind: "sail", from: 0.14, to: 0.86, height: 1.35 }, { kind: "thumbSpike", size: 0.24 }] }),
  muttaburrasaurus: like(iguanodon, { colors: { back: "#6a6a3e", belly: "#d6cb98", mark: "#b0672f" }, bands: 7, girth: 1, extras: [{ kind: "headLump", path: [[0.3, 0.26, 0.04, 0.04], [0.42, 0.28, 0.18, 0.14], [0.62, 0.24, 0.26, 0.17], [0.82, 0.12, 0.18, 0.13], [0.92, 0.04, 0.04, 0.04]] }] }),
  australovenator: like(liliensternus, { colors: { back: "#6a7048", belly: "#ded3a2", mark: "#373c24" }, bands: 10, girth: 1.12, head: { length: 1.3, height: 0.54 }, fore: { reach: 1.45, radius: 0.14 } }),
  oviraptor: like(velociraptor, {
    colors: { back: "#6f4a5a", belly: "#e3d0bd", mark: "#c98a3a", horn: "#3b332b" }, bands: 0, girth: 1.06, head: { length: 1.02, height: 0.8, width: 0.46, snout: 0.82, beak: true },
    extras: [{ kind: "wings", size: 1.7 }, { kind: "tailFan", size: 1.15, length: 0.16 }, { kind: "headPlate", outline: [[0.1, 0.36], [0.16, 0.72], [0.5, 0.74], [0.76, 0.3]] }],
  }),
  gallimimus: {
    colors: { back: "#8c7a5e", belly: "#e8dcc0", mark: "#4f4434", horn: "#4a4238" },
    bands: 0,
    spine: [[-5, 3.6, 0.03, 0.03], [-3.4, 3.4, 0.13, 0.12], [-1.7, 3.35, 0.3, 0.24], [0, 3.4, 0.58, 0.44], [1.1, 3.35, 0.6, 0.46], [1.9, 3.65, 0.4, 0.32], [2.4, 4.4, 0.2, 0.16], [2.8, 5.3, 0.15, 0.13], [3.1, 5.8, 0.14, 0.12]],
    head: { at: [3.1, 5.8], length: 1, height: 0.38, width: 0.28, pitch: 0.12, snout: 0.42, beak: true },
    hind: { at: [0, 3.2], z: 0.34, radius: 0.2, pose: "bird" },
    fore: { at: [1.85, 3.15], z: 0.36, radius: 0.11, pose: "arm", reach: 1.5 },
    extras: [{ kind: "wings", size: 1.2 }, { kind: "tailFan", size: 0.7, length: 0.2 }],
  },
  therizinosaurus: {
    colors: { back: "#5b4c3c", belly: "#cdb892", mark: "#332a20", horn: "#d9ceb0" },
    bands: 0,
    spine: [[-4.7, 2.6, 0.03, 0.03], [-3.1, 2.8, 0.2, 0.17], [-1.5, 3.2, 0.58, 0.48], [0, 3.9, 1.12, 0.92], [1.2, 4.7, 1, 0.8], [2, 5.7, 0.52, 0.42], [2.5, 6.8, 0.28, 0.23], [2.9, 7.8, 0.21, 0.18], [3.2, 8.2, 0.19, 0.16]],
    head: { at: [3.2, 8.2], length: 0.86, height: 0.42, width: 0.3, pitch: 0.18, snout: 0.5, beak: true },
    hind: { at: [0, 3.2], z: 0.56, radius: 0.36, pose: "bird" },
    fore: { at: [1.7, 4.5], z: 0.66, radius: 0.18, pose: "arm", reach: 1.9 },
    extras: [{ kind: "sickles", size: 1.7 }, { kind: "wings", size: 1.6 }, { kind: "tailFan", size: 1, length: 0.2 }],
  },
  tarbosaurus: like(tyrannosaurus, { colors: { back: "#6f6248", belly: "#d8c79c", mark: "#2f3a38" }, bands: 12, girth: 0.92, head: { width: 0.58, height: 0.96 }, fore: { reach: 0.5 } }),
  pachycephalosaurus: like(psittacosaurus, {
    colors: { back: "#5f6f4a", belly: "#ddd0a0", mark: "#b5673a", horn: "#cdbb8c" }, bands: 7, girth: 0.9, head: { length: 1.1, height: 0.8, width: 0.66, snout: 0.6 },
    extras: [
      { kind: "headLump", path: [[-0.26, 0.34, 0.05, 0.05], [-0.14, 0.36, 0.3, 0.27], [0.08, 0.4, 0.44, 0.34], [0.32, 0.38, 0.34, 0.29], [0.5, 0.3, 0.05, 0.05]] },
      { kind: "headSpike", from: [-0.12, 0.2, 0.3], to: [-0.34, 0.28, 0.56], radius: 0.08 },
      { kind: "headSpike", from: [-0.12, 0, 0.36], to: [-0.3, -0.04, 0.66], radius: 0.08 },
      { kind: "headSpike", from: [0.8, 0.12, 0.14], to: [0.82, 0.42, 0.22], radius: 0.06 },
    ],
  }),
  parasaurolophus: like(edmontosaurus, { colors: { back: "#4f7064", belly: "#d8cf9e", mark: "#b5502c" }, bands: 6, head: { length: 1.25 }, extras: [{ kind: "headLump", path: [[0.6, 0.3, 0.08, 0.06], [0.2, 0.58, 0.16, 0.1], [-0.4, 0.86, 0.17, 0.1], [-0.95, 1.02, 0.15, 0.09], [-1.15, 1.02, 0.06, 0.05]] }] }),
  maiasaura: like(edmontosaurus, { colors: { back: "#8a6038", belly: "#e2cd9c", mark: "#4f3520" }, bands: 10, head: { length: 1.35, height: 0.7 }, extras: [{ kind: "headSpike", from: [0.32, 0.36, 0.2], to: [0.24, 0.66, 0.22], radius: 0.12 }] }),
  corythosaurus: like(edmontosaurus, { colors: { back: "#5c6a3a", belly: "#dfd29c", mark: "#c07a30" }, bands: 9, head: { length: 1.2 }, extras: [{ kind: "headPlate", outline: [[0.74, 0.2], [0.6, 0.85], [0.3, 1.4], [-0.06, 1.45], [-0.26, 0.95], [-0.16, 0.3]] }] }),
  styracosaurus: like(triceratops, { colors: { back: "#6d6f4a", belly: "#d8c894", mark: "#a84a2c", horn: "#e6dcc0" }, bands: 0, girth: 0.94, extras: [{ kind: "frill", size: 1.25 }, { kind: "frillSpikes", size: 1.4 }, { kind: "headSpike", from: [0.74, 0.16, 0], to: [0.86, 1.45, 0], radius: 0.18 }] }),
};

/** Every animal with a dossier. */
export const everySpecies: Record<string, Species> = { ...species, ...gallery };
