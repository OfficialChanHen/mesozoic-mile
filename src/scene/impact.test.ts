import { describe, expect, test } from "vitest";
import { stops } from "@/data/stops";
import { biomeAt, biomes } from "./biomes";
import { CURTAIN, impactAt } from "./impact";

const day = stops.findIndex((stop) => stop.id === "impact");
const walk = Array.from({ length: 1300 }, (_, i) => i / 100);
const brightness = (hex: string) => [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0);

describe("the impact", () => {
  test("nothing of it shows at any stop but the last day", () => {
    for (const stop of stops.keys()) expect(impactAt(stop), stops[stop].id).toMatchObject({ glow: 0, dark: 0, dust: 0, scorch: 0 });
    expect(impactAt(day - 1).fall).toBe(0);
    expect(impactAt(day).fall).toBeGreaterThan(0.5);
  });

  test("the asteroid lands, then the sky glows, then it goes dark, in that order", () => {
    const first = (reached: (p: number) => boolean) => walk.find(reached)!;
    const landed = first((p) => impactAt(p).fall >= 1);
    const brightest = first((p) => impactAt(p).glow > 0.99);
    const darkest = first((p) => impactAt(p).dark > 0.99);
    expect(landed).toBeGreaterThan(day);
    expect(brightest).toBeGreaterThan(landed);
    expect(darkest).toBeGreaterThan(brightest);
    expect(darkest).toBeLessThanOrEqual(CURTAIN);
  });

  test("the dust is thickest exactly when the scene changes behind it", () => expect(impactAt(CURTAIN).dust).toBe(1));

  test("the sky and light go dark, and come back for the birds", () => {
    expect(brightness(biomeAt(CURTAIN).sky[0])).toBeLessThan(brightness(biomes.impact.sky[0]) + 10);
    expect(brightness(biomeAt(CURTAIN).sky[1])).toBeLessThan(200);
    expect(biomeAt(CURTAIN).light[0]).toBeLessThan(biomes.impact.light[0] / 2);
    expect(biomeAt(day + 1).sky).toEqual(biomes.birds.sky);
  });

  test("it swells rather than flashes, however fast someone scrolls back and forth", () => {
    for (const p of walk) for (const key of ["glow", "dark", "dust"] as const) expect(Math.abs(impactAt(p + 0.01)[key] - impactAt(p)[key])).toBeLessThan(0.16);
  });
});
