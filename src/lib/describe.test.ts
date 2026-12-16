import { expect, test } from "vitest";
import { describeLength, describeRange } from "./describe";

test("a date range reads oldest first, and a single date reads as an estimate", () => {
  expect(describeRange(75, 71)).toBe("75 to 71 million years ago");
  expect(describeRange(150.8, 148.5)).toBe("150.8 to 148.5 million years ago");
  expect(describeRange(186, 186)).toBe("about 186 million years ago");
});

test("lengths round to one decimal, and small animals use centimeters", () => {
  expect(describeLength([1.5, 2.07])).toBe("1.5 to 2.1 m");
  expect(describeLength([18, 22])).toBe("18 to 22 m");
  expect(describeLength([7, 7])).toBe("about 7 m");
  expect(describeLength([0.3, 0.5])).toBe("30 to 50 cm");
});
