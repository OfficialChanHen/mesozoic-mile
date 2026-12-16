import { describe, expect, test } from "vitest";
import { buildCreature } from "./creature";
import { species } from "./species";

describe.each(Object.entries(species))("%s", (_, spec) => {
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

  test("is light enough for a phone", () => {
    expect(position.count / 3).toBeLessThan(6000);
  });
});

test("the same measurements always give the same animal", () => {
  const [a, b] = [0, 1].map(() => buildCreature(species.triceratops).getAttribute("position").array);
  expect(a).toEqual(b);
});
