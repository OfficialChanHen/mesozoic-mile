import { Color } from "three";
import { Facets, noise, smoothRings, type P3 } from "./mesh";

/** Measurements in tenths of the animal's length. It faces +x and stands on y = 0. */
export type Species = {
  colors: { back: string; belly: string; mark: string; horn?: string };
  /** Darker bands across the back. 0 for none. */
  bands: number;
  /** Tail tip to the back of the skull: [x, y, half height, half width]. */
  spine: [number, number, number, number][];
  head: {
    at: [number, number];
    length: number;
    height: number;
    width: number;
    /** Downward tilt in radians. */
    pitch: number;
    /** Height of the snout tip as a share of the skull's height. */
    snout: number;
    beak?: boolean;
    /** A bird's round head and short bill, instead of a muzzle and jaw. */
    bill?: boolean;
  };
  hind: Limb;
  fore: Limb;
  extras?: Extra[];
};

export type Limb = {
  /** Top of the limb, inside the body. */
  at: [number, number];
  /** Distance from the midline. */
  z: number;
  radius: number;
  pose: "bird" | "pillar" | "sprawl" | "arm";
  /** Arms only: how long they are. */
  reach?: number;
};

export type Extra =
  | { kind: "plates"; from: number; to: number; size: number }
  | { kind: "tailSpikes"; size: number }
  | { kind: "sail"; from: number; to: number; height: number }
  | { kind: "frill"; size: number }
  | { kind: "horns"; brow: number; nose: number }
  | { kind: "crests"; size: number }
  | { kind: "wings"; size: number }
  | { kind: "tailFan"; size: number; length: number }
  | { kind: "thumbSpike"; size: number }
  | { kind: "scutes"; size: number }
  /** Spikes in rows along the body. `out` runs from 0, straight up, to 1, straight sideways. */
  | { kind: "spikes"; from: number; to: number; count: number; size: number; out: number; radius?: number }
  /** One spike on the skull, or a pair when it stands off the midline. Points are [along, up, out]. */
  | { kind: "headSpike"; from: P3; to: P3; radius: number }
  /** A thin plate along the top of the skull: [along, up] points. With `across`, [out, up] points that far along it. */
  | { kind: "headPlate"; outline: [number, number][]; across?: number }
  /** A rounded part of the skull: [along, up, half height, half width]. */
  | { kind: "headLump"; path: [number, number, number, number][] }
  | { kind: "frillSpikes"; size: number }
  | { kind: "club"; size: number }
  | { kind: "sickles"; size: number }
  | { kind: "legWings"; size: number };

export type Joints = { shoulder: [number, number]; skull: [number, number]; hip: number; reach: number };

const onHead: Extra["kind"][] = ["frill", "horns", "crests", "headSpike", "headPlate", "headLump", "frillSpikes"];

type Spine = ReturnType<typeof smoothRings>;

/** Distant ones have far fewer facets. */
export function buildCreature(spec: Species, distant = false) {
  const mesh = new Facets(distant);
  const back = new Color(spec.colors.back);
  const belly = new Color(spec.colors.belly);
  const mark = new Color(spec.colors.mark);
  const horn = new Color(spec.colors.horn ?? "#d9d2bd");
  const dark = new Color("#16130f");
  const limbColor = back.clone().lerp(belly, 0.25);

  const skin = (t: number, up: number) => {
    const color = belly.clone().lerp(back, Math.min(Math.max(up * 0.9 + 0.62, 0), 1));
    if (spec.bands && up > 0.1 && Math.sin(t * spec.bands * Math.PI * 2 + noise(Math.floor(t * 40)) * 1.4) > 0.45) color.lerp(mark, 0.75);
    return color;
  };

  const { head, fore } = spec;
  const spine = smoothRings(spec.spine, distant ? 14 : 34);
  const shoulderX = fore.at[0] + 0.15;
  const shoulder: [number, number] = [shoulderX, spine.reduce((best, ring) => (Math.abs(ring.at[0] - shoulderX) < Math.abs(best.at[0] - shoulderX) ? ring : best)).at[1]];
  const [toHeadX, toHeadY] = [head.at[0] - shoulder[0], head.at[1] - shoulder[1]];
  const body = {
    neck: ([x, y]: P3) => {
      const t = Math.min(Math.max(((x - shoulder[0]) * toHeadX + (y - shoulder[1]) * toHeadY) / (toHeadX ** 2 + toHeadY ** 2), 0), 1);
      return t * t * (3 - 2 * t);
    },
  };
  mesh.part = body;
  mesh.tube(spine, 10, skin);
  mesh.part = { neck: 1 };
  const [cos, sin] = [Math.cos(head.pitch), Math.sin(head.pitch)];
  /** A point on the skull: along the snout, up from its middle, and out to the side. */
  const skull = (along: number, up: number, out = 0): P3 => {
    const [x, y] = [along * head.length, up * head.height];
    return [head.at[0] + x * cos + y * sin, head.at[1] - x * sin + y * cos, out * head.width];
  };
  const profile = (rows: [number, number, number, number][]) =>
    rows.map(([along, up, high, wide]) => ({ at: skull(along, up), ry: (high * head.height) / 2, rz: (wide * head.width) / 2 }));
  const tip = head.snout;
  if (head.bill) {
    mesh.tube(profile([[-0.16, -0.06, 0.6, 0.64], [0.06, 0.04, 0.98, 0.98], [0.3, 0.06, 1, 1], [0.5, 0.02, 0.8, 0.8], [0.62, -0.02, 0.44, 0.44]]), 9, (_, up) => skin(0.02, up));
    mesh.cone(skull(0.56, 0), skull(1, -0.16), 0.2 * head.height, 6, horn);
  } else mesh.tube(
    profile([
      [-0.14, 0.02, 0.72, 0.72],
      [0.12, 0.1, 0.84, 1],
      [0.36, 0.1, 0.72, 0.86],
      [0.68, 0.06 - (0.6 - tip) * 0.16, 0.3 + tip * 0.42, 0.56],
      [0.93, 0.02 - (0.6 - tip) * 0.3, 0.14 + tip * 0.42, 0.42],
      [1, -0.02 - (0.6 - tip) * 0.34, 0.1 + tip * 0.2, 0.24],
    ]),
    8,
    (t, up) => (head.beak && t > 0.8 ? horn : skin(0.02, up)),
  );
  if (!head.bill) mesh.tube(
    profile([
      [0, -0.24, 0.3, 0.7],
      [0.35, -0.34, 0.26, 0.64],
      [0.7, -0.3 - (0.6 - tip) * 0.1, 0.16, 0.42],
      [0.94, -0.24 - (0.6 - tip) * 0.34, 0.09, 0.28],
    ]),
    6,
    (t) => (head.beak && t > 0.7 ? horn : belly),
  );
  for (const side of [-1, 1]) {
    const eye = head.bill ? skull(0.4, 0.14, side * 0.42) : skull(0.3, 0.24, side * 0.4);
    mesh.cone(eye, [eye[0] + 0.02, eye[1], eye[2] + side * 0.05 * (head.width + 0.3)], 0.07 * (head.height + 0.15), 6, dark, 0);
  }

  for (const side of [-1, 1]) {
    addLimb(mesh, spec.hind, side, limbColor, horn, side * 0.34);
    addLimb(mesh, spec.fore, side, limbColor, horn, side * -0.3);
  }
  for (const extra of spec.extras ?? []) {
    mesh.part = onHead.includes(extra.kind) ? { neck: 1 } : body;
    addExtra(mesh, extra, { spec, spine, skull, back, mark, horn });
  }

  const geometry = mesh.build();
  const snout = skull(1, 0);
  const [dx, dy] = [snout[0] - shoulder[0], snout[1] - shoulder[1]];
  const down = Math.asin(Math.max((0.4 - shoulder[1]) / Math.hypot(dx, dy), -1));
  /** Joints the scene needs to move the animal. `reach` turns the neck until the mouth is at the ground. */
  geometry.userData = { shoulder, skull: head.at, hip: spec.hind.at[1], reach: Math.max(down - Math.atan2(dy, dx), -1.5) } satisfies Joints;
  return geometry;
}

/** `stride` moves one foot ahead of the other so the animal looks mid-step. */
function addLimb(mesh: Facets, limb: Limb, side: number, color: Color, claw: Color, stride: number) {
  const [x, h] = limb.at;
  const r = limb.radius;
  const z = side * limb.z;
  const paint = () => color;
  const hind = stride * side > 0;
  const phase = (side > 0 ? 0 : Math.PI) + (hind ? 0 : Math.PI / 2);

  if (limb.pose === "arm") {
    mesh.part = { limb: [x, h, phase, 0.3] };
    const reach = limb.reach ?? 1;
    const elbow: P3 = [x - reach * 0.22, h - reach * 0.48, z * 1.18];
    const wrist: P3 = [x + reach * 0.3, h - reach * 0.72, z * 1.08];
    mesh.tube([{ at: [x, h, z * 0.8], ry: r * 1.25, rz: r * 1.1 }, { at: elbow, ry: r * 0.75, rz: r * 0.75 }, { at: wrist, ry: r * 0.5, rz: r * 0.5 }], 6, paint);
    for (const spread of [-1, 0, 1])
      mesh.cone(wrist, [wrist[0] + reach * 0.24, wrist[1] - reach * (0.16 + 0.05 * spread), wrist[2] + spread * r * 0.8], r * 0.34, 4, claw);
    return;
  }

  const s = stride * h * (limb.pose === "bird" ? 0.85 : 0.5);
  mesh.part = { limb: [x, h, phase, 1], stride: s / h };
  if (limb.pose === "pillar") {
    const foot: P3 = [x + s, 0.02, z];
    mesh.tube(
      [
        { at: [x, h, z * 0.82], ry: r * 1.7, rz: r * 1.2 },
        { at: [x + h * 0.05 + s * 0.4, h * 0.52, z], ry: r * 1.05, rz: r },
        { at: [x - h * 0.02 + s * 0.85, h * 0.16, z], ry: r * 0.8, rz: r * 0.8 },
        { at: foot, ry: r * 1.05, rz: r * 1.05 },
      ],
      8,
      paint,
    );
    for (const spread of [-0.6, 0, 0.6]) mesh.cone([foot[0] + r * 0.7, r * 0.22, z + spread * r], [foot[0] + r * 1.35, 0.02, z + spread * r * 1.2], r * 0.26, 4, claw);
    return;
  }

  const out = limb.pose === "sprawl" ? 1.55 : 1.05;
  const knee: P3 = [x + h * 0.24 + s * 0.6, h * 0.58, z * out];
  const ankle: P3 = [x - h * 0.16 + s * 0.9, h * 0.25, z * out];
  const ball: P3 = [x + h * 0.06 + s, h * 0.035, z * out];
  mesh.tube(
    [
      { at: [x - h * 0.04, h * 1.02, z * 0.75], ry: r * 2.1, rz: r * 1.15 },
      { at: [x + h * 0.12 + s * 0.3, h * 0.8, z], ry: r * 1.75, rz: r * 1.1 },
      { at: knee, ry: r * 1.05, rz: r * 0.85 },
      { at: [(knee[0] + ankle[0]) / 2 - h * 0.03, h * 0.42, z * out], ry: r * 0.85, rz: r * 0.7 },
      { at: ankle, ry: r * 0.48, rz: r * 0.46 },
      { at: ball, ry: r * 0.42, rz: r * 0.5 },
    ],
    7,
    paint,
  );
  for (const spread of [-1, 0, 1]) {
    const toe: P3 = [ball[0] + h * (0.22 - Math.abs(spread) * 0.05), 0.02, ball[2] + spread * h * 0.09];
    mesh.cone([ball[0] - r * 0.2, h * 0.03, ball[2]], toe, r * 0.36, 5, color);
    mesh.cone(toe, [toe[0] + h * 0.06, 0.01, toe[2] + spread * h * 0.015], r * 0.16, 4, claw);
  }
}

type Parts = {
  spec: Species;
  spine: Spine;
  skull: (along: number, up: number, out?: number) => P3;
  back: Color;
  mark: Color;
  horn: Color;
};

function addExtra(mesh: Facets, extra: Extra, { spec, spine, skull, back, mark, horn }: Parts) {
  const ringAt = (t: number) => spine[Math.round(t * (spine.length - 1))];
  switch (extra.kind) {
    case "plates": {
      const count = 17;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const ring = ringAt(extra.from + (extra.to - extra.from) * t);
        const size = extra.size * (0.28 + 0.72 * Math.sin(Math.PI * Math.min(t * 0.92 + 0.1, 1)));
        const side = i % 2 ? 1 : -1;
        const [x, y] = [ring.at[0], ring.at[1] + ring.ry * 0.86];
        const z = side * ring.rz * 0.28;
        const lean = side * size * 0.16;
        const outline: P3[] = [
          [x - size * 0.22, y, z],
          [x - size * 0.5, y + size * 0.5, z + lean * 0.5],
          [x - size * 0.06, y + size * 1.15, z + lean],
          [x + size * 0.42, y + size * 0.48, z + lean * 0.5],
          [x + size * 0.22, y, z],
        ];
        const middle: P3 = [x, y + size * 0.45, z + lean * 0.5 + side * 0.06];
        const other: P3 = [x, y + size * 0.45, z + lean * 0.5 - side * 0.06];
        outline.forEach((p, k) => {
          const q = outline[(k + 1) % outline.length];
          mesh.tri(p, q, middle, mark, 0.16);
          mesh.tri(q, p, other, mark, 0.16);
        });
      }
      break;
    }
    case "tailSpikes":
      for (const t of [0.05, 0.11])
        for (const side of [-1, 1]) {
          const ring = ringAt(t);
          mesh.cone(ring.at, [ring.at[0] - extra.size * 0.55, ring.at[1] + extra.size * 0.5, side * extra.size * 0.8], 0.09, 5, horn);
        }
      break;
    case "sail": {
      const count = 16;
      const points = Array.from({ length: count + 1 }, (_, i) => {
        const t = i / count;
        const ring = ringAt(extra.from + (extra.to - extra.from) * t);
        const height = extra.height * Math.sin(Math.PI * t) ** 0.6 * (1 + 0.05 * Math.sin(i * 2.4)) * (t > 0.42 && t < 0.58 ? 0.94 : 1);
        return { x: ring.at[0], y: ring.at[1] + ring.ry * 0.75, height };
      });
      for (let i = 0; i < count; i++) {
        const [a, b] = [points[i], points[i + 1]];
        const ridge = i % 2 ? 0.1 : 0.03;
        for (const side of [-1, 1]) {
          const z = (share: number, r: number) => side * (0.16 * (1 - share) + r * 0.5);
          const split = 0.55;
          const low = (p: typeof a, r: number): P3 => [p.x, p.y, z(0, r)];
          const mid = (p: typeof a, r: number): P3 => [p.x - 0.08, p.y + p.height * split, z(split, r)];
          const top = (p: typeof a): P3 => [p.x - 0.14, p.y + p.height, 0];
          mesh.quad(low(a, ridge), low(b, 0.1 - ridge), mid(b, 0.1 - ridge), mid(a, ridge), back, 0.12);
          mesh.quad(mid(a, ridge), mid(b, 0.1 - ridge), top(b), top(a), mark, 0.12);
        }
      }
      break;
    }
    case "frill": {
      const centre = skull(-0.02, 0.2);
      const count = 12;
      const rim = Array.from({ length: count + 1 }, (_, i): P3 => {
        const angle = (i / count) * Math.PI * 1.24 - Math.PI * 0.12;
        const wave = 1 + (i % 2 ? 0.07 : 0);
        return [centre[0] - extra.size * (0.62 + 0.3 * Math.sin(angle)), centre[1] + Math.sin(angle) * extra.size * 0.95 * wave, Math.cos(angle) * extra.size * 0.9 * wave];
      });
      const inner = rim.map(([x, y, z]): P3 => [centre[0] + (x - centre[0]) * 0.5 + 0.1, centre[1] + (y - centre[1]) * 0.55, z * 0.55]);
      for (let i = 0; i < count; i++) {
        mesh.quad(inner[i], inner[i + 1], rim[i + 1], rim[i], i % 3 === 1 ? mark : back, 0.12);
        mesh.tri(centre, inner[i], inner[i + 1], back);
        const [p, q] = [rim[i], rim[i + 1]];
        const peak: P3 = [(p[0] + q[0]) / 2 - 0.04, (p[1] + q[1]) / 2 + (((p[1] + q[1]) / 2 - centre[1]) * 0.1), ((p[2] + q[2]) / 2) * 1.1];
        mesh.tri(p, q, peak, horn);
      }
      break;
    }
    case "horns":
      for (const side of [-1, 1]) {
        const base = skull(0.3, 0.46, side * 0.28);
        const bend: P3 = [base[0] + extra.brow * 0.52, base[1] + extra.brow * 0.34, base[2] + side * extra.brow * 0.14];
        const end: P3 = [base[0] + extra.brow, base[1] + extra.brow * 0.88, base[2] + side * extra.brow * 0.12];
        mesh.tube([{ at: base, ry: 0.14, rz: 0.14 }, { at: bend, ry: 0.085, rz: 0.085 }, { at: end, ry: 0.006, rz: 0.006 }], 6, () => horn);
      }
      mesh.cone(skull(0.72, 0.2), skull(0.8, 0.2 + extra.nose), 0.11, 6, horn);
      break;
    case "crests":
      for (const side of [-1, 1]) {
        const base: P3[] = [0.12, 0.34, 0.56, 0.84].map((along) => skull(along, 0.36 - along * 0.14, side * 0.2));
        const top: P3[] = [0.06, 0.26, 0.52, 0.8].map((along, i) => skull(along, 0.4 + extra.size * [0.5, 1, 0.8, 0.06][i], side * 0.34));
        for (let i = 0; i < 3; i++) mesh.quad(base[i], base[i + 1], top[i + 1], top[i], mark);
      }
      break;
    case "wings": {
      const { at, z, reach = 1 } = spec.fore;
      for (const side of [-1, 1]) {
        const shoulder: P3 = [at[0], at[1], side * z];
        mesh.part = { limb: [at[0], at[1], side > 0 ? Math.PI / 2 : Math.PI * 1.5, 0.3] };
        const hand: P3 = [at[0] + reach * 0.3, at[1] - reach * 0.66, side * z * 1.25];
        const feathers = 9;
        for (let i = 0; i < feathers; i++) {
          const t = i / (feathers - 1);
          const root: P3 = [shoulder[0] + (hand[0] - shoulder[0]) * t, shoulder[1] + (hand[1] - shoulder[1]) * t, side * z * (1.2 + t * 0.3)];
          const size = extra.size * (0.5 + 0.5 * Math.sin(Math.PI * (0.25 + t * 0.5)));
          const angle = 0.18 + t * 0.55;
          const along = (share: number, across: number): P3 => [
            root[0] - Math.cos(angle) * size * share + Math.sin(angle) * across,
            root[1] - Math.sin(angle) * size * share - Math.cos(angle) * across,
            root[2] + side * share * 0.3 * extra.size * (1 - t * 0.4) + side * i * 0.012,
          ];
          const width = extra.size * 0.1;
          const shade = back.clone().lerp(mark, i % 2 ? 0.1 : 0);
          mesh.quad(along(0, -width * 0.6), along(0.72, -width), along(0.72, width), along(0, width * 0.6), shade, 0.14);
          mesh.tri(along(0.72, -width), along(1, 0), along(0.72, width), mark, 0.14);
        }
      }
      break;
    }
    case "tailFan": {
      const pairs = 11;
      for (let i = 0; i < pairs; i++) {
        const ring = ringAt((i / pairs) * extra.length);
        for (const side of [-1, 1]) {
          const size = extra.size * (1 - (i / pairs) * 0.45);
          const [x, y] = ring.at;
          mesh.tri([x + 0.12, y + 0.02, side * ring.rz * 0.5], [x - 0.14, y + 0.02, side * ring.rz * 0.5], [x - size * 0.95, y - 0.05, side * size * 0.62], i % 2 ? mark : back, 0.12);
          mesh.tri([x + 0.12, y + 0.02, side * ring.rz * 0.5], [x - size * 0.95, y - 0.05, side * size * 0.62], [x - size * 0.45, y - 0.02, side * size * 0.66], i % 2 ? mark : back, 0.12);
        }
      }
      break;
    }
    case "thumbSpike": {
      const { at, z, radius } = spec.fore;
      for (const side of [-1, 1]) mesh.cone([at[0] - side * at[1] * 0.12, at[1] * 0.16, side * (z - radius * 0.2)], [at[0] - side * at[1] * 0.12 + extra.size * 0.5, at[1] * 0.16 + extra.size, side * (z - radius * 0.9)], 0.07, 5, horn);
      break;
    }
    case "spikes":
      for (let i = 0; i < extra.count; i++) {
        const ring = ringAt(extra.from + (extra.to - extra.from) * (extra.count > 1 ? i / (extra.count - 1) : 0));
        const angle = (extra.out * Math.PI) / 2;
        for (const side of [-1, 1]) {
          const [up, out] = [Math.cos(angle), Math.sin(angle) * side];
          const root: P3 = [ring.at[0], ring.at[1] + up * ring.ry * 0.85, Math.max(0.2, Math.abs(out)) * side * ring.rz * 0.85];
          mesh.cone(root, [root[0] - extra.size * 0.45, root[1] + up * extra.size, root[2] + (out + 0.15 * side) * extra.size], extra.radius ?? extra.size * 0.16, 5, horn);
        }
      }
      break;
    case "headSpike":
      for (const side of extra.from[2] || extra.to[2] ? [-1, 1] : [1])
        mesh.cone(skull(extra.from[0], extra.from[1], side * extra.from[2]), skull(extra.to[0], extra.to[1], side * extra.to[2]), extra.radius, 6, horn);
      break;
    case "headPlate": {
      const middle = extra.outline.reduce(([a, b], [x, y]) => [a + x / extra.outline.length, b + y / extra.outline.length], [0, 0]);
      extra.outline.forEach((p, i) => {
        const q = extra.outline[(i + 1) % extra.outline.length];
        for (const side of [-1, 1]) {
          const { across } = extra;
          const on = ([a, up]: number[], bulge = 0) => (across === undefined ? skull(a, up, bulge * 0.16) : skull(across + bulge * 0.05, up, a));
          mesh.tri(on(p), on(q), on(middle, side), mark, 0.14);
        }
      });
      break;
    }
    case "headLump":
      mesh.tube(extra.path.map(([along, up, ry, rz]) => ({ at: skull(along, up), ry, rz })), 8, (t, up) => (up > 0.3 ? mark : back));
      break;
    case "frillSpikes": {
      const centre = skull(-0.02, 0.2);
      for (const [angle, share] of [[0.35, 0.55], [0.75, 0.85], [1.15, 1]])
        for (const side of [-1, 1]) {
          const at = (reach: number): P3 => [centre[0] - reach * (0.62 + 0.3 * Math.sin(angle)), centre[1] + Math.sin(angle) * reach * 0.95, side * Math.cos(angle) * reach * 0.9];
          mesh.cone(at(extra.size * 0.9), at(extra.size * (1 + 0.85 * share)), 0.12, 5, horn);
        }
      break;
    }
    case "club": {
      const end = ringAt(0.02);
      const knob = (dx: number, share: number) => ({ at: [end.at[0] + dx * extra.size, end.at[1], 0] as P3, ry: extra.size * 0.5 * share, rz: extra.size * 0.85 * share });
      mesh.tube([knob(-0.7, 0.2), knob(-0.4, 0.9), knob(0.2, 1), knob(0.7, 0.25)], 8, () => mark);
      break;
    }
    case "sickles": {
      const { at, z, reach = 1 } = spec.fore;
      for (const side of [-1, 1]) {
        mesh.part = { limb: [at[0], at[1], side > 0 ? Math.PI / 2 : Math.PI * 1.5, 0.3] };
        for (const spread of [-1, 0, 1]) {
          const root: P3 = [at[0] + reach * 0.3, at[1] - reach * 0.72, side * (z * 1.08 + spread * 0.12)];
          const bend: P3 = [root[0] + extra.size * 0.5, root[1] - extra.size * 0.42, root[2]];
          mesh.tube([{ at: root, ry: 0.08, rz: 0.06 }, { at: bend, ry: 0.055, rz: 0.04 }, { at: [bend[0] + extra.size * 0.22, bend[1] - extra.size * 0.6, bend[2]], ry: 0.005, rz: 0.005 }], 5, () => horn);
        }
      }
      break;
    }
    case "legWings": {
      const [x, h] = spec.hind.at;
      for (const side of [-1, 1])
        for (let i = 0; i < 6; i++) {
          const root: P3 = [x + 0.15 - i * 0.07, h * (0.62 - i * 0.08), side * spec.hind.z * 1.1];
          const end: P3 = [root[0] - extra.size, root[1] + extra.size * 0.04 * (i - 2), root[2] + side * extra.size * 0.45];
          mesh.tri([root[0], root[1] + 0.12, root[2]], [root[0], root[1] - 0.12, root[2]], end, i % 2 ? mark : back, 0.14);
        }
      break;
    }
    case "scutes":
      for (let i = 3; i < spine.length - 2; i++) {
        const ring = spine[i];
        for (const side of [-1, 1]) mesh.cone([ring.at[0], ring.at[1] + ring.ry * 0.86, side * ring.rz * 0.26], [ring.at[0] - extra.size * 0.6, ring.at[1] + ring.ry + extra.size * 0.5, side * ring.rz * 0.28], extra.size * 0.5, 4, mark);
      }
      break;
  }
}
