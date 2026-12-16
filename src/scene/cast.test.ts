import { describe, expect, test } from "vitest";
import { stops } from "@/data/stops";
import { casts, onStage } from "./cast";

describe("who stands where", () => {
  test("every stop shows exactly the animals its caption names", () => {
    for (const stop of stops) expect([...new Set((casts[stop.id] ?? []).map(([slug]) => slug))].sort(), stop.id).toEqual([...stop.animals].sort());
  });

  test("no animal is ever seen at a neighboring stop", () => {
    stops.forEach((_, i) => {
      expect(onStage(i, i)).toBe(true);
      expect(onStage(i, i + 1)).toBe(false);
      expect(onStage(i, i - 1)).toBe(false);
    });
  });
});
