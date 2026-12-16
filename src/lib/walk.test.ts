import { describe, expect, test } from "vitest";
import { clampProgress, formatMa, maAt, milesWalked, nearestStop, periodAt, restingPoint, stepFrom, swipe, swipeTo } from "./walk";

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

  test("a stop only pulls in a visitor who is already close", () => {
    expect(restingPoint(2.1, 4)).toBe(2);
    expect(restingPoint(1.86, 4)).toBe(2);
    expect(restingPoint(2.3, 4)).toBe(2.3);
    expect(restingPoint(1.5, 4)).toBe(1.5);
    expect(restingPoint(2.95, 4)).toBe(3);
    expect(restingPoint(-1, 4)).toBe(0);
  });

  test("a caption holds still near its stop, then swipes away in the direction of travel", () => {
    expect(swipe(2, 2)).toBe(0);
    expect(swipe(2, 2.18)).toBe(0);
    expect(swipe(2, 2.45)).toBeLessThan(0);
    expect(swipe(2, 3)).toBe(-1);
    expect(swipe(2, 1.6)).toBeGreaterThan(0);
    expect(swipe(2, 1)).toBe(1);
  });

  test("captions further off wait in line instead of piling up", () => {
    expect(swipe(4, 1)).toBe(3);
    expect(swipe(0, 2.5)).toBe(-2.5);
  });

  test("one caption swipes in exactly as the last one swipes out, so they never overlap", () => {
    for (let p = 0; p <= 1; p += 0.01) expect(swipe(1, p) - swipe(0, p)).toBeCloseTo(1);
  });

  test("the arrows step on from a stop, and to the stop on either side from in between", () => {
    expect(stepFrom(1, 1, 4)).toBe(2);
    expect(stepFrom(1, -1, 4)).toBe(0);
    expect(stepFrom(1.1, 1, 4)).toBe(2);
    expect(stepFrom(1.9, -1, 4)).toBe(1);
    expect(stepFrom(1.4, 1, 4)).toBe(2);
    expect(stepFrom(1.6, -1, 4)).toBe(1);
    expect(stepFrom(0, -1, 4)).toBe(0);
    expect(stepFrom(0.4, -1, 4)).toBe(0);
    expect(stepFrom(3, 1, 4)).toBe(3);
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
    expect(periodAt(62.5).name).toBe("Paleogene");
  });

  test("dates drop a pointless .0", () => {
    expect(formatMa(66)).toBe("66");
    expect(formatMa(201.4)).toBe("201.4");
    expect(formatMa(186.04)).toBe("186");
  });
});

test("a swipe goes one stop on, from between stops to the nearest side, and never past the ends", () => {
  expect(swipeTo(3, 3.2, 1, 14)).toBe(4);
  expect(swipeTo(3, 2.8, -1, 14)).toBe(2);
  expect(swipeTo(5.4, 5.6, 1, 14)).toBe(6);
  expect(swipeTo(5.4, 5.2, -1, 14)).toBe(5);
  expect(swipeTo(5.7, 6.6, 1, 14)).toBe(7);
  expect(swipeTo(13, 13, 1, 14)).toBe(13);
  expect(swipeTo(0, 0, -1, 14)).toBe(0);
});
