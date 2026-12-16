import { expect, test, vi } from "vitest";
import { stops } from "@/data/stops";
import * as biomes from "./biomes";
import { buildLand, buildWater } from "./land";

vi.mock("./biomes", async (original) => {
  const real = await original<typeof import("./biomes")>();
  return { ...real, biomeAt: vi.fn(real.biomeAt) };
});

test("building the land reuses blended biomes, so the page doesn't freeze while it loads", () => {
  buildLand(stops.length);
  buildWater(stops.length);
  expect(vi.mocked(biomes.biomeAt).mock.calls.length).toBeLessThan(4000);
});
