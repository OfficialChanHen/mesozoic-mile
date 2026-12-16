import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from "three";
import { noise } from "@/lib/noise";

export { noise };

export type P3 = [x: number, y: number, z: number];

export type Part = {
  /** Hip or shoulder x and y, where in the step this leg is (radians), and how far it swings. */
  limb?: [x: number, y: number, phase: number, swing: number];
  /** 0 on the body, 1 on the head. */
  neck?: number | ((point: P3) => number);
  /** How far forward the leg is already drawn, in radians. */
  stride?: number;
};

/**
 * Collects flat-colored triangles for one mesh. Each facet gets its own slight
 * shade, which is what makes the models look cut from card.
 */
export class Facets {
  /** Coarse ones are for things far away: about half the sides on every tube. */
  constructor(private coarse = false) {}

  private positions: number[] = [];
  private colors: number[] = [];
  private count = 0;
  private limbs: number[] = [];
  private necks: number[] = [];
  /** Set while building something that moves: which joint the next facets hang from. */
  part?: Part;

  tri(a: P3, b: P3, c: P3, color: Color, jitter = 0.09) {
    const shade = 1 + (noise(this.count++) - 0.5) * 2 * jitter;
    for (const p of [a, b, c]) {
      this.positions.push(...p);
      if (this.part) {
        const { limb, neck, stride = 0 } = this.part;
        this.limbs.push(...(limb ?? [0, 0, 0, 0]));
        this.necks.push(typeof neck === "function" ? neck(p) : (neck ?? 0), stride);
      }
      this.colors.push(color.r * shade, color.g * shade, color.b * shade);
    }
  }

  quad(a: P3, b: P3, c: P3, d: P3, color: Color, jitter?: number) {
    this.tri(a, b, c, color, jitter);
    this.tri(a, c, d, color, jitter);
  }

  cone(base: P3, tip: P3, radius: number, sides: number, color: Color, jitter?: number) {
    this.tube([{ at: base, ry: radius, rz: radius }, { at: tip, ry: 0.004, rz: 0.004 }], sides, () => color, jitter);
  }

  /** Joins rings of points along a path. `up` is +1 on top of the ring and -1 below. */
  tube(rings: Ring[], sides: number, colorAt: (t: number, up: number) => Color, jitter?: number) {
    if (this.coarse) sides = Math.max(Math.round(sides * 0.5), 3);
    const loops = rings.map((ring, i) => {
      const before = new Vector3(...rings[Math.max(i - 1, 0)].at);
      const after = new Vector3(...rings[Math.min(i + 1, rings.length - 1)].at);
      const along = after.sub(before).normalize();
      const across = Math.abs(along.z) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
      const side = across.sub(along.clone().multiplyScalar(across.dot(along))).normalize();
      const up = side.clone().cross(along);
      return Array.from({ length: sides }, (_, k): P3 => {
        const angle = ((k + 0.5) / sides) * Math.PI * 2;
        const [u, s] = [Math.sin(angle) * ring.ry, Math.cos(angle) * ring.rz];
        return [ring.at[0] + up.x * u + side.x * s, ring.at[1] + up.y * u + side.y * s, ring.at[2] + up.z * u + side.z * s];
      });
    });
    for (let i = 0; i < loops.length - 1; i++)
      for (let k = 0; k < sides; k++) {
        const next = (k + 1) % sides;
        const color = colorAt((i + 0.5) / (loops.length - 1), Math.sin(((k + 1) / sides) * Math.PI * 2));
        this.quad(loops[i][k], loops[i + 1][k], loops[i + 1][next], loops[i][next], color, jitter);
      }
    const cap = (loop: P3[], at: P3, flip: boolean, color: Color) =>
      loop.forEach((p, k) => {
        const q = loop[(k + 1) % sides];
        this.tri(at, flip ? q : p, flip ? p : q, color, jitter);
      });
    cap(loops[0], rings[0].at, false, colorAt(0, 0));
    cap(loops.at(-1)!, rings.at(-1)!.at, true, colorAt(1, 0));
  }

  build() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    if (this.limbs.length) {
      geometry.setAttribute("limb", new Float32BufferAttribute(this.limbs, 4));
      geometry.setAttribute("neck", new Float32BufferAttribute(this.necks, 2));
    }
    geometry.computeVertexNormals();
    return geometry;
  }
}

export type Ring = { at: P3; ry: number; rz: number };

/** Smooth rings through a few control points: [x, y, half height, half width]. */
export function smoothRings(points: [number, number, number, number][], steps: number): Ring[] {
  const path = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)), false, "centripetal");
  const size = new CatmullRomCurve3(points.map(([, , ry, rz], i) => new Vector3(ry, rz, i * 0.5)), false, "centripetal");
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const p = path.getPoint(t);
    const s = size.getPoint(t);
    return { at: [p.x, p.y, 0], ry: Math.max(s.x, 0.015), rz: Math.max(s.y, 0.015) };
  });
}
