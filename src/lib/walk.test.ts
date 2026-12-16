import { describe, expect, test } from "vitest";
import { clampProgress, formatMa, maAt, milesWalked, nearestStop, periodAt } from "./walk";

const dates = [251.9, 247, 231, 66];

describe("the walk", () => {
  test("a date is read straight off a stop", () => {
    expect(maAt(0, dates)).toBe(251.9);
    expect(maAt(2, dates)).toBe(231);
    expect(maAt(3, dates)).toBe(66);
  });

  test("between stops the date moves evenly", () => {
    expect(maAt(1.5, dates)).toBeCloseTo(239);
    expect(maAt(2.25, dates)).toBeCloseTo(189.75);
  });

  test("overscroll and bad numbers stay on the mile", () => {
    expect(clampProgress(-0.4, 4)).toBe(0);
    expect(clampProgress(9, 4)).toBe(3);
    expect(clampProgress(Number.NaN, 4)).toBe(0);
    expect(maAt(-1, dates)).toBe(251.9);
    expect(maAt(12, dates)).toBe(66);
  });

  test("the nearest stop changes at the halfway point", () => {
    expect(nearestStop(1.49, 4)).toBe(1);
    expect(nearestStop(1.5, 4)).toBe(2);
    expect(nearestStop(7, 4)).toBe(3);
  });

  test("the whole age of dinosaurs is exactly one mile", () => {
    expect(milesWalked(251.9)).toBe(0);
    expect(milesWalked(66)).toBe(1);
    expect(milesWalked(158.95)).toBeCloseTo(0.5);
  });

  test("a boundary date belongs to the period that starts there", () => {
    expect(periodAt(251.9).name).toBe("Triassic");
    expect(periodAt(201.5).name).toBe("Triassic");
    expect(periodAt(201.4).name).toBe("Jurassic");
    expect(periodAt(143.1).name).toBe("Cretaceous");
    expect(periodAt(66).name).toBe("Cretaceous");
  });

  test("dates drop a pointless .0", () => {
    expect(formatMa(66)).toBe("66");
    expect(formatMa(201.4)).toBe("201.4");
    expect(formatMa(186.04)).toBe("186");
  });
});
