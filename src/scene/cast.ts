import { CURTAIN, LAST_DAY } from "./impact";
import { species } from "./species";

/** Headings in radians: 0 walks right, positive turns away from the visitor. */
const RIGHT = -0.42;
const LEFT = Math.PI + 0.42;

export type Actor = {
  slug: string;
  /** 1 is an adult. */
  grown?: number;
  /** Meters right of the stop and towards the visitor. For a roamer, the middle of its loop. */
  at: [x: number, z: number];
  turn?: number;
  does: "watch" | "graze" | "brood" | "roam";
  /** Roamers circle an oval. Those on the same one, at the same pace, follow or chase each other. */
  loop?: { size: [x: number, z: number]; pace: number; lag: number };
};

/** Typical adult length in meters. */
const METERS: Record<string, number> = {
  euparkeria: 0.6, eoraptor: 1.25, herrerasaurus: 5, plateosaurus: 8, liliensternus: 5.15, dilophosaurus: 7, scutellosaurus: 1.3,
  brachiosaurus: 22, stegosaurus: 9, allosaurus: 8, archaeopteryx: 0.5, iguanodon: 10, spinosaurus: 14, velociraptor: 2, protoceratops: 2.3,
  tyrannosaurus: 12.4, triceratops: 8.5, edmontosaurus: 11, ankylosaurus: 7, tsidiiyazhi: 0.35,
};

/** Several animals sharing one loop, front to back. */
const file = (at: [number, number], size: [number, number], pace: number, members: [slug: string, lag: number, grown?: number][]): Actor[] =>
  members.map(([slug, lag, grown]) => ({ slug, grown, at, does: "roam", loop: { size, pace, lag: -lag } }));

/**
 * Only animals that shared a place and time share a stop. Fossils back the young
 * Stegosaurus with adults, the three young Triceratops, and Velociraptor fighting
 * Protoceratops. Other families, herds, packs and nests are reasonable guesses.
 */
export const casts: Record<string, Actor[]> = {
  euparkeria: [
    { slug: "euparkeria", at: [-0.2, 0], turn: RIGHT, does: "watch" },
    { slug: "euparkeria", grown: 0.5, at: [1.7, 1], turn: LEFT, does: "graze" },
    ...file([1, -7], [5, 1.8], 0.7, [["euparkeria", 0, 0.9]]),
  ],
  eoraptor: [
    { slug: "eoraptor", at: [-0.6, 0], turn: RIGHT, does: "watch" },
    { slug: "eoraptor", grown: 0.5, at: [2.1, 1], turn: LEFT, does: "graze" },
    ...file([1, -13], [10, 4], 3.4, [["eoraptor", 0, 0.9], ["eoraptor", 0.06], ["eoraptor", 0.13, 0.85], ["herrerasaurus", 0.3]]),
  ],
  plateosaurus: [
    { slug: "plateosaurus", at: [-2.4, -1], turn: RIGHT, does: "graze" },
    { slug: "plateosaurus", grown: 0.85, at: [5.6, -2.2], turn: LEFT + 0.3, does: "brood" },
    { slug: "plateosaurus", grown: 0.36, at: [2.2, 2.9], turn: LEFT, does: "watch" },
    { slug: "liliensternus", at: [-13, -11], turn: RIGHT, does: "watch" },
    ...file([3, -21], [15, 4.5], 1.3, [["plateosaurus", 0], ["plateosaurus", 0.13, 0.9], ["plateosaurus", 0.22, 0.45]]),
  ],
  dilophosaurus: [
    { slug: "dilophosaurus", at: [-1, 0], turn: RIGHT, does: "watch" },
    { slug: "dilophosaurus", grown: 0.4, at: [4.2, 1.6], turn: LEFT, does: "watch" },
    ...file([3, -8], [8.5, 2.2], 2.6, [["scutellosaurus", 0], ["scutellosaurus", 0.1, 0.85], ["scutellosaurus", 0.19, 0.55]]),
  ],
  brachiosaurus: [
    { slug: "brachiosaurus", at: [-3, -5], turn: RIGHT + 0.1, does: "watch" },
    { slug: "stegosaurus", at: [7.5, 1.5], turn: LEFT, does: "graze" },
    { slug: "stegosaurus", grown: 0.36, at: [2, 4], turn: RIGHT, does: "graze" },
    { slug: "stegosaurus", grown: 0.3, at: [-1.6, 5], turn: LEFT, does: "watch" },
    { slug: "allosaurus", at: [-11.5, 3], turn: RIGHT, does: "watch" },
    ...file([-3, -24], [10, 4], 1.2, [["brachiosaurus", 0, 0.9], ["brachiosaurus", 0.28, 0.42]]),
  ],
  archaeopteryx: [
    { slug: "archaeopteryx", at: [-0.4, 0], turn: RIGHT, does: "watch" },
    { slug: "archaeopteryx", grown: 0.8, at: [1.4, -1.6], turn: LEFT, does: "graze" },
    ...file([-0.5, -3.4], [3.6, 0.8], 1.5, [["archaeopteryx", 0, 0.9]]),
  ],
  iguanodon: [
    { slug: "iguanodon", at: [-2, -1], turn: RIGHT, does: "graze" },
    { slug: "iguanodon", grown: 0.38, at: [4.4, 2.4], turn: LEFT, does: "graze" },
    { slug: "iguanodon", grown: 0.34, at: [0.6, 3.8], turn: RIGHT, does: "watch" },
    { slug: "iguanodon", grown: 0.88, at: [8.6, -3.4], turn: LEFT + 0.2, does: "brood" },
    ...file([0, -17], [13, 3.4], 1.3, [["iguanodon", 0], ["iguanodon", 0.19, 0.9], ["iguanodon", 0.33, 0.5]]),
  ],
  // Alone: nothing suggests it lived in groups.
  spinosaurus: [{ slug: "spinosaurus", at: [0, 0], turn: RIGHT, does: "watch" }],
  velociraptor: [
    { slug: "velociraptor", at: [-2.7, 0.2], turn: RIGHT, does: "watch" },
    { slug: "protoceratops", at: [2.6, -0.6], turn: LEFT, does: "brood" },
    { slug: "protoceratops", grown: 0.36, at: [1.1, 1.9], turn: LEFT, does: "watch" },
    { slug: "protoceratops", grown: 0.32, at: [2.6, 2.7], turn: RIGHT, does: "graze" },
    ...file([0, -8], [7, 1.8], 1.8, [["velociraptor", 0, 0.95], ["velociraptor", 0.2, 0.9]]),
  ],
  tyrannosaurus: [
    { slug: "tyrannosaurus", at: [-6.4, -0.5], turn: RIGHT, does: "watch" },
    { slug: "tyrannosaurus", grown: 0.4, at: [-10.4, 4.4], turn: RIGHT, does: "watch" },
    { slug: "triceratops", at: [5.4, 0.8], turn: LEFT, does: "watch" },
    ...file([5, -13], [10, 3], 1.4, [["triceratops", 0, 0.52], ["triceratops", 0.1, 0.46], ["triceratops", 0.2, 0.5]]),
  ],
  impact: [
    { slug: "edmontosaurus", at: [-4.6, -1], turn: RIGHT + 0.5, does: "watch" },
    { slug: "edmontosaurus", grown: 0.42, at: [-0.6, 2.6], turn: RIGHT, does: "watch" },
    { slug: "ankylosaurus", at: [6.2, 1.2], turn: LEFT - 0.2, does: "watch" },
    ...file([2, -14], [13, 3.6], 3.2, [["edmontosaurus", 0], ["edmontosaurus", 0.24, 0.9], ["edmontosaurus", 0.42, 0.5]]),
  ],
  birds: [
    { slug: "tsidiiyazhi", at: [-0.5, 0], turn: RIGHT, does: "watch" },
    { slug: "tsidiiyazhi", grown: 0.92, at: [1.2, -0.9], turn: LEFT, does: "graze" },
    { slug: "tsidiiyazhi", grown: 0.6, at: [0.7, 1.1], turn: LEFT, does: "graze" },
  ],
};

/** Herds cross the land far behind. Each is drawn in one go, so its members are all one kind. */
const herd = (slug: string, at: [number, number], size: [number, number], pace: number): Actor[] => file(at, size, pace, [1, 0.94, 0.86, 0.98, 0.9, 0.95].map((grown, i) => [slug, i * 0.085, grown]));

export const herds: Record<string, Actor[]> = {
  plateosaurus: herd("plateosaurus", [2, -38], [24, 8], 1.1),
  velociraptor: herd("protoceratops", [1, -22], [14, 5], 0.9),
  impact: herd("edmontosaurus", [2, -34], [24, 8], 2.6),
};

/** Eggs, beside whoever is sitting by them. */
export const nests: Record<string, [x: number, z: number, size: number][]> = {
  plateosaurus: [[5.4, 1.4, 0.95]],
  iguanodon: [[7, 1, 1]],
  velociraptor: [[4, 1, 0.55]],
};

/** Evens out sizes so a half-meter animal and a 22-meter one can share a walk. */
const displayLength = (meters: number) => 3 * Math.sqrt(meters);

export function placeAt({ slug, grown = 1, at: [x, z], turn = 0, loop }: Actor, seconds: number) {
  const scale = (displayLength(METERS[slug]) * grown) / 10;
  if (!loop) return { x, z, turn, scale, cadence: 0 };
  const [rx, rz] = loop.size;
  const angle = (loop.pace * seconds) / Math.hypot(rx, rz) / Math.SQRT1_2 + loop.lag * Math.PI * 2;
  const stride = 1.9 * species[slug].hind.at[1] * scale;
  return {
    x: x + Math.cos(angle) * rx,
    z: z + Math.sin(angle) * rz,
    turn: Math.atan2(-Math.cos(angle) * rz, -Math.sin(angle) * rx),
    scale,
    cadence: (loop.pace / stride) * Math.PI * 2,
  };
}

/** Animals from one stop never share the view at the next: they lived millions of years apart. */
export function onStage(stop: number, progress: number) {
  // On the last day they change places behind the dust instead.
  if (stop === LAST_DAY && progress >= CURTAIN) return false;
  if (stop === LAST_DAY + 1 && progress < CURTAIN) return false;
  return Math.abs(progress - stop) < 0.9;
}
