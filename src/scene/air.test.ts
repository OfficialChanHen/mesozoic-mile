import { describe, expect, test } from "vitest";
import { stops } from "@/data/stops";
import { airAt, flakeAt } from "./air";

const at = (id: string) => airAt(stops.findIndex((stop) => stop.id === id));

describe("what drifts in the air", () => {
  test("leaves fall only where there are broad-leaved trees, ash only near fire, sand only in the desert", () => {
    expect(at("tyrannosaurus").kind).toBe("leaf");
    expect(at("eruptions").kind).toBe("ash");
    expect(at("velociraptor").kind).toBe("sand");
    expect(at("archaeopteryx").amount).toBe(0);
  });

  test("ash is thickest after the impact and gone by the birds", () => {
    const after = airAt(12.5);
    expect(after).toEqual({ kind: "ash", amount: 1 });
    expect(at("eruptions").amount).toBeLessThan(1);
    expect(at("birds").kind).not.toBe("ash");
  });

  test("one kind has thinned out before the next begins", () => {
    for (let p = 0; p < 13; p += 0.005) {
      const [a, b] = [airAt(p), airAt(p + 0.005)];
      if (a.kind !== b.kind) expect(Math.max(a.amount, b.amount), `at ${p.toFixed(3)}`).toBeLessThan(0.06);
    }
  });

  test("leaves and ash fall, and sand blows sideways", () => {
    for (const kind of ["leaf", "ash"] as const) expect(flakeAt(kind, 3, 0.2).y).toBeLessThan(flakeAt(kind, 3, 0.1).y);
    const [a, b] = [flakeAt("sand", 3, 0.1), flakeAt("sand", 3, 0.2)];
    expect(Math.abs(b.x - a.x)).toBeGreaterThan(Math.abs(b.y - a.y) * 3);
  });
});
