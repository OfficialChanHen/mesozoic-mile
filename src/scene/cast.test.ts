import { describe, expect, test } from "vitest";
import { stops } from "@/data/stops";
import { casts, herds, onStage, placeAt, type Actor } from "./cast";
import { CURTAIN } from "./impact";
import { heightAt, SPACING } from "./land";

const all = stops.flatMap((stop, i) => [...(casts[stop.id] ?? []), ...(herds[stop.id] ?? [])].map((actor) => ({ stop, i, actor })));
const times = Array.from({ length: 60 }, (_, i) => i * 1.7);
const bodyLength = (actor: Actor) => placeAt(actor, 0).scale * 10;

describe("who stands where", () => {
  test("every stop shows exactly the animals its caption names", () => {
    for (const stop of stops) expect([...new Set((casts[stop.id] ?? []).map(({ slug }) => slug))].sort(), stop.id).toEqual([...stop.animals].sort());
  });

  test("no animal is ever seen at a neighboring stop", () => {
    stops.forEach((_, i) => {
      expect(onStage(i, i)).toBe(true);
      expect(onStage(i, i + 1)).toBe(false);
      expect(onStage(i, i - 1)).toBe(false);
    });
  });
});

describe("the last day", () => {
  const [impact, birds] = ["impact", "birds"].map((id) => stops.findIndex((stop) => stop.id === id));

  test("those who died are gone once the dust closes, and the birds wait behind it", () => {
    expect(onStage(impact, CURTAIN - 0.05)).toBe(true);
    expect(onStage(birds, CURTAIN - 0.05)).toBe(false);
    expect(onStage(impact, CURTAIN + 0.05)).toBe(false);
    expect(onStage(birds, CURTAIN + 0.05)).toBe(true);
  });
});

describe("a living place", () => {
  test("herds cross the land behind, each of one kind that its stop names", () => {
    expect(Object.keys(herds).length).toBeGreaterThanOrEqual(3);
    for (const [id, herd] of Object.entries(herds)) {
      expect(herd.length, id).toBeGreaterThanOrEqual(5);
      expect(new Set(herd.map(({ slug }) => slug)).size, id).toBe(1);
      expect(stops.find((stop) => stop.id === id)!.animals).toContain(herd[0].slug);
    }
  });

  test("adults and young appear, and the young are smaller", () => {
    const young = all.filter(({ actor }) => (actor.grown ?? 1) < 0.7);
    expect(new Set(young.map(({ stop }) => stop.id)).size).toBeGreaterThanOrEqual(6);
    for (const { actor, stop } of young) {
      const adult = casts[stop.id].find((other) => other.slug === actor.slug && (other.grown ?? 1) >= 0.8)!;
      expect(adult, `${stop.id}: an adult ${actor.slug}`).toBeDefined();
      expect(bodyLength(actor)).toBeLessThan(bodyLength(adult));
    }
  });

  test("animals face both ways and do different things", () => {
    const facing = all.map(({ actor }) => Math.cos(placeAt(actor, 0).turn) > 0);
    expect(facing.filter(Boolean).length).toBeGreaterThan(8);
    expect(facing.filter((right) => !right).length).toBeGreaterThan(8);
    expect(new Set(all.map(({ actor }) => actor.does))).toEqual(new Set(["watch", "graze", "brood", "roam"]));
  });

  test("walkers look where they are going", () => {
    for (const { actor } of all.filter(({ actor }) => actor.does === "roam"))
      for (const time of times) {
        const [a, b] = [placeAt(actor, time), placeAt(actor, time + 0.01)];
        const [dx, dz] = [b.x - a.x, b.z - a.z];
        const ahead = (dx * Math.cos(a.turn) - dz * Math.sin(a.turn)) / Math.hypot(dx, dz);
        expect(ahead, actor.slug).toBeGreaterThan(0.95);
      }
  });

  test("nobody walks into deep water", () => {
    for (const { actor, i, stop } of all)
      for (const time of times) {
        const { x, z } = placeAt(actor, time);
        expect(heightAt(i * SPACING + x, z), `${stop.id}: ${actor.slug} at ${x.toFixed(1)}, ${z.toFixed(1)}`).toBeGreaterThan(-0.75);
      }
  });

  test("nobody walks through anybody else", () => {
    for (const stop of stops) {
      const cast = [...(casts[stop.id] ?? []), ...(herds[stop.id] ?? [])];
      for (const time of times)
        cast.forEach((a, k) =>
          cast.slice(k + 1).forEach((b) => {
            const [p, q] = [placeAt(a, time), placeAt(b, time)];
            const room = (bodyLength(a) + bodyLength(b)) * 0.2;
            expect(Math.hypot(p.x - q.x, p.z - q.z), `${stop.id}: ${a.slug} and ${b.slug} at ${time}`).toBeGreaterThan(room);
          }),
        );
    }
  });
});
