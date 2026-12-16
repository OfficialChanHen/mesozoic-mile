import { describe, expect, test } from "vitest";
import { herds } from "./cast";
import { buildCreature } from "./creature";
import { everySpecies } from "./gallery";

describe.each(Object.entries(everySpecies))("%s", (_, spec) => {
  const geometry = buildCreature(spec);
  const position = geometry.getAttribute("position");
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;

  test("has no broken points", () => {
    expect(position.count).toBeGreaterThan(300);
    for (const name of ["position", "normal", "color"])
      expect(geometry.getAttribute(name).array.every(Number.isFinite), name).toBe(true);
  });

  test("stands on the ground", () => {
    expect(box.min.y).toBeGreaterThan(-0.12);
    expect(box.min.y).toBeLessThan(0.12);
  });

  test("is about ten units long, facing right", () => {
    const length = box.max.x - box.min.x;
    expect(length).toBeGreaterThan(8.5);
    expect(length).toBeLessThan(11.5);
  });

  test("is the same on both sides", () => {
    expect(box.max.z + box.min.z).toBeCloseTo(0, 1);
  });

  test("has legs that swing from the hip and a neck that bends, and the rest stays put", () => {
    const limb = geometry.getAttribute("limb");
    const neck = geometry.getAttribute("neck");
    const phases = new Set<number>();
    let [still, head] = [0, 0];
    for (let i = 0; i < position.count; i++) {
      if (limb.getW(i)) phases.add(Math.round(limb.getZ(i) * 10));
      else if (!neck.getX(i)) still++;
      if (neck.getX(i) === 1) head++;
    }
    expect(phases.size).toBeGreaterThanOrEqual(2);
    expect(still).toBeGreaterThan(100);
    expect(head).toBeGreaterThan(100);
    expect(geometry.userData.reach).toBeLessThan(0);
  });

  test("is light enough for a phone", () => {
    expect(position.count / 3).toBeLessThan(6000);
  });
});

test("the same measurements always give the same animal", () => {
  const [a, b] = [0, 1].map(() => buildCreature(everySpecies.triceratops).getAttribute("position").array);
  expect(a).toEqual(b);
});

test("a distant herd is drawn from a much lighter model of the same size", () => {
  for (const slug of new Set(Object.values(herds).flat().map((actor) => actor.slug))) {
    const [near, far] = [false, true].map((distant) => buildCreature(everySpecies[slug], distant));
    expect(far.getAttribute("position").count, slug).toBeLessThan(near.getAttribute("position").count * 0.45);
    const [a, b] = [near, far].map((model) => {
      model.computeBoundingBox();
      return model.boundingBox!.max.x - model.boundingBox!.min.x;
    });
    expect(Math.abs(a - b), slug).toBeLessThan(0.3);
  }
});
