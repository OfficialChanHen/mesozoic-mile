import { describe, expect, test } from "vitest";
import { stops } from "@/data/stops";
import { biomeAt, biomes, mixHex } from "./biomes";

describe("biomes", () => {
  test("there is one for every stop", () => expect(Object.keys(biomes)).toEqual(stops.map((stop) => stop.id)));

  test("a stop shows its own land and sky, and holds it near the stop", () => {
    expect(biomeAt(9).sky).toEqual(biomes.spinosaurus.sky);
    expect(biomeAt(9.2).water).toBe(biomes.spinosaurus.water);
    expect(biomeAt(12).sky).toEqual(biomes.impact.sky);
  });

  test("halfway between stops is an even mix", () => {
    expect(biomeAt(9.5).water).toBeCloseTo((biomes.spinosaurus.water + biomes.velociraptor.water) / 2);
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
  });

  test("the land never jumps as you walk", () => {
    for (let p = 0; p < 12; p += 0.01) expect(Math.abs(biomeAt(p + 0.01).hills - biomeAt(p).hills)).toBeLessThan(0.5);
  });

  test("past the ends is the same as the ends", () => {
    expect(biomeAt(-3)).toEqual(biomeAt(0));
    expect(biomeAt(40)).toEqual(biomeAt(12));
  });
});
