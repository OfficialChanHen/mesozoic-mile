import { impactAt } from "./impact";

export type Plant = "fern" | "cycad" | "treeFern" | "horsetail" | "conifer" | "araucaria" | "broadleaf" | "flowers" | "dead" | "rock";

export type Biome = {
  /** Top of the sky, then the horizon. The horizon color is also the haze. */
  sky: [string, string];
  sun: string;
  /** Sunlight and fill light. */
  light: [number, number];
  ground: [string, string];
  hills: number;
  mountains: number;
  /** 0 is dry, 1 floods the land behind the animals. */
  water: number;
  sea: string;
  /** Distance at which the land fades out. */
  haze: number;
};

type Place = Biome & {
  /** Rough number of each plant around this stop. */
  plants: Partial<Record<Plant, number>>;
  /** Width and height the camera keeps in view. */
  frame: [width: number, height: number];
};

export const biomes: Record<string, Place> = {
  start: {
    sky: ["#8a6f5a", "#e3b487"], sun: "#ffe0b0", light: [2.3, 1.3], ground: ["#a8714b", "#8a5a3f"], hills: 5, mountains: 15, water: 0, sea: "#6d7f74", haze: 120,
    plants: { dead: 16, rock: 34 }, frame: [17, 8],
  },
  euparkeria: {
    sky: ["#5f93a6", "#ecd9ae"], sun: "#fff0c8", light: [2.7, 1.5], ground: ["#b07a4c", "#93693f"], hills: 4, mountains: 11, water: 0.25, sea: "#5f8f8c", haze: 130,
    plants: { horsetail: 26, fern: 40, rock: 18, dead: 5 }, frame: [5.4, 3.1],
  },
  eoraptor: {
    sky: ["#4f8fb0", "#f0dfba"], sun: "#fff0d0", light: [2.7, 1.5], ground: ["#a86a45", "#7d7a42"], hills: 6, mountains: 22, water: 0.15, sea: "#5c8c86", haze: 150,
    plants: { conifer: 34, fern: 46, cycad: 22, horsetail: 14, rock: 12 }, frame: [7, 4.3],
  },
  plateosaurus: {
    sky: ["#4a90bd", "#e9e3c4"], sun: "#fff4d8", light: [2.8, 1.5], ground: ["#b08a55", "#8d8a4c"], hills: 5, mountains: 12, water: 0.1, sea: "#5c8c8a", haze: 150,
    plants: { conifer: 38, cycad: 30, fern: 54, rock: 10 }, frame: [15, 8.5],
  },
  eruptions: {
    sky: ["#2b1d26", "#b5462a"], sun: "#ff8a4a", light: [2.2, 1.5], ground: ["#5d4743", "#473637"], hills: 4, mountains: 9, water: 0, sea: "#3a3034", haze: 110,
    plants: { dead: 26, rock: 46 }, frame: [34, 15],
  },
  dilophosaurus: {
    sky: ["#3f88b5", "#f1d2a8"], sun: "#ffedc6", light: [2.8, 1.5], ground: ["#b5633f", "#8a6f42"], hills: 9, mountains: 18, water: 0.45, sea: "#4f8f92", haze: 140,
    plants: { conifer: 30, cycad: 22, fern: 54, horsetail: 18, treeFern: 14, rock: 8 }, frame: [13, 7.8],
  },
  brachiosaurus: {
    sky: ["#3c8cc4", "#dfeadf"], sun: "#fff6df", light: [2.9, 1.6], ground: ["#7f8f45", "#a08a4e"], hills: 6, mountains: 14, water: 0.3, sea: "#4c8fa0", haze: 170,
    plants: { araucaria: 34, conifer: 26, cycad: 30, fern: 70, treeFern: 10 }, frame: [27, 15.5],
  },
  archaeopteryx: {
    sky: ["#2f93c9", "#d9f0ea"], sun: "#fffbe8", light: [3, 1.7], ground: ["#e0cfa0", "#b9b27a"], hills: 1.5, mountains: 2.5, water: 1, sea: "#3fb0b5", haze: 170,
    plants: { cycad: 16, fern: 26, rock: 22, conifer: 6 }, frame: [4.4, 3],
  },
  iguanodon: {
    sky: ["#5d9bbf", "#e6ecd8"], sun: "#fff5d6", light: [2.7, 1.6], ground: ["#6f8d44", "#57773d"], hills: 5, mountains: 9, water: 0.4, sea: "#4f8d93", haze: 130,
    plants: { conifer: 38, treeFern: 26, fern: 70, flowers: 26, broadleaf: 6, horsetail: 10 }, frame: [17, 9],
  },
  spinosaurus: {
    sky: ["#3e93a8", "#f3e2b4"], sun: "#fff0c0", light: [2.9, 1.6], ground: ["#8f8a4a", "#6f7c40"], hills: 2, mountains: 4, water: 0.9, sea: "#4b8a78", haze: 130,
    plants: { treeFern: 46, fern: 64, flowers: 14, broadleaf: 28, horsetail: 22 }, frame: [17, 9],
  },
  velociraptor: {
    sky: ["#4f9ac4", "#f6ddb0"], sun: "#fff0cc", light: [3.1, 1.6], ground: ["#d9a662", "#c98f4f"], hills: 9, mountains: 8, water: 0, sea: "#5c9a94", haze: 130,
    plants: { rock: 14, dead: 5, fern: 8 }, frame: [9.4, 5],
  },
  tyrannosaurus: {
    sky: ["#4a7fb0", "#f2cfa4"], sun: "#ffdfae", light: [2.6, 1.5], ground: ["#64803f", "#7d7a42"], hills: 5, mountains: 17, water: 0.2, sea: "#4f8390", haze: 140,
    plants: { broadleaf: 48, conifer: 34, flowers: 24, fern: 60, treeFern: 5 }, frame: [24, 11],
  },
  impact: {
    sky: ["#1c1018", "#dd5a2a"], sun: "#ffb066", light: [2.4, 1.5], ground: ["#7a5c3c", "#62503a"], hills: 4, mountains: 8, water: 0, sea: "#2f2a30", haze: 120,
    plants: { broadleaf: 26, conifer: 28, dead: 14, fern: 34, rock: 10 }, frame: [25, 12],
  },
  birds: {
    sky: ["#4f9fcb", "#f6ecca"], sun: "#fff3cf", light: [2.9, 1.7], ground: ["#6d9440", "#8a9a4c"], hills: 4, mountains: 8, water: 0.25, sea: "#4c9297", haze: 140,
    plants: { broadleaf: 40, fern: 96, flowers: 17, treeFern: 10, dead: 7, rock: 6 }, frame: [4.6, 3.1],
  },
};

const places = Object.values(biomes);

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function mixHex(a: string, b: string, t: number) {
  const [from, to] = [channels(a), channels(b)];
  return `#${from.map((value, i) => Math.round(value + (to[i] - value) * t).toString(16).padStart(2, "0")).join("")}`;
}

/** Which two stops a point lies between, and how far it has changed from one to the other. */
export function between(progress: number) {
  const p = Math.min(Math.max(progress, 0), places.length - 1);
  const i = Math.min(Math.floor(p), places.length - 2);
  const x = Math.min(Math.max((p - i - 0.25) / 0.5, 0), 1);
  return { from: i, to: i + 1, t: x * x * (3 - 2 * x) };
}

export function biomeAt(progress: number): Biome {
  const { from, to, t } = between(progress);
  const [a, b] = [places[from], places[to]];
  const mix = (x: number, y: number) => x + (y - x) * t;
  const hex = (x: string, y: string) => mixHex(x, y, t);
  const { glow, dark } = impactAt(progress);
  /** The fireball lights the sky, then the dust puts it out. */
  const burn = (color: string, lit: string, out: string) => mixHex(mixHex(color, lit, glow * 0.85), out, dark);
  return {
    sky: [burn(hex(a.sky[0], b.sky[0]), "#8a2f1c", "#0b090d"), burn(hex(a.sky[1], b.sky[1]), "#ffc266", "#3d2820")],
    sun: burn(hex(a.sun, b.sun), "#ffb45c", "#c98a62"),
    light: [mix(a.light[0], b.light[0]) * (1 - dark * 0.8) + glow * 2, mix(a.light[1], b.light[1]) * (1 - dark * 0.65)],
    ground: [hex(a.ground[0], b.ground[0]), hex(a.ground[1], b.ground[1])],
    hills: mix(a.hills, b.hills),
    mountains: mix(a.mountains, b.mountains),
    water: mix(a.water, b.water),
    sea: hex(a.sea, b.sea),
    haze: mix(a.haze, b.haze),
  };
}
