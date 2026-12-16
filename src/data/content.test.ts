import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { dossiers, findDossier } from "./dossiers";
import { MILE_END, MILE_START, periods } from "./periods";
import { stops } from "./stops";
import { everySpecies } from "@/scene/gallery";

test("periods run from the start of the mile to the end without gaps", () => {
  expect(periods[0].from).toBe(MILE_START);
  expect(periods.at(-1)!.to).toBe(MILE_END);
  periods.slice(1).forEach((period, i) => expect(period.from).toBe(periods[i].to));
});

describe("stops", () => {
  test("there are 14, in order, from the first day to the impact and on to the birds", () => {
    expect(stops).toHaveLength(14);
    expect(stops[0].ma).toBe(MILE_START);
    expect(stops.at(-2)!.ma).toBe(MILE_END);
    stops.slice(1).forEach((stop, i) => expect(stop.ma, stop.id).toBeLessThan(stops[i].ma));
  });

  test("the extinction and the survivors are two separate stops", () => {
    const [impact, birds] = stops.slice(-2);
    expect([impact.id, birds.id]).toEqual(["impact", "birds"]);
    expect(impact.animals).not.toContain("tsidiiyazhi");
    expect(birds.animals).toEqual(["tsidiiyazhi"]);
    expect(birds.story).toContain("dinosaurs");
  });

  test("each has its own link", () => {
    expect(new Set(stops.map((stop) => stop.id)).size).toBe(stops.length);
  });

  test("every animal at a stop has a dossier and was alive then", () => {
    for (const stop of stops)
      for (const slug of stop.animals) {
        const dossier = findDossier(slug);
        expect(dossier, slug).toBeDefined();
        expect(dossier!.from, slug).toBeGreaterThanOrEqual(stop.ma);
        expect(dossier!.to, slug).toBeLessThanOrEqual(stop.ma);
      }
  });

  test("captions fit a small phone", () => {
    for (const stop of stops) expect(stop.story.length, stop.id).toBeLessThanOrEqual(230);
  });
});

describe("dossiers", () => {
  test("no animal has two", () => expect(new Set(dossiers.map((d) => d.slug)).size).toBe(dossiers.length));

  test.each(dossiers.map((d) => [d.slug, d] as const))("%s is complete and sourced", (slug, d) => {
    expect(slug).toBe(d.name.toLowerCase());
    expect(d.from).toBeGreaterThanOrEqual(d.to);
    expect(d.length[0]).toBeLessThanOrEqual(d.length[1]);
    expect(d.relatives.length).toBeGreaterThanOrEqual(2);
    expect(d.relatives.map((r) => r.name)).not.toContain(d.name);
    expect(d.meaning).toMatch(/^The .*[^.]$/);
    expect(d.say).not.toContain(".");
    for (const text of [d.say, d.meaning, d.weight, d.diet, d.found, d.home, d.fact, d.group]) expect(text.trim()).not.toBe("");
    expect(d.sites.length).toBeGreaterThan(0);
    expect(d.fact.length, "fact").toBeLessThanOrEqual(175);
    expect(d.sources.length).toBeGreaterThan(0);
    for (const source of d.sources) expect(source.href).toMatch(/^https:\/\//);
    expect(everySpecies[slug], "a 3D model").toBeDefined();
    expect(existsSync(`public/share/${slug}.jpg`), "a share image: npm run plates -- share/").toBe(true);
  });

  test("Euparkeria is never called a dinosaur", () => {
    expect(findDossier("euparkeria")!.dinosaur).toBe(false);
    expect(dossiers.filter((d) => !d.dinosaur)).toHaveLength(1);
  });

  test("an unknown name finds nothing", () => {
    expect(findDossier("godzilla")).toBeUndefined();
    expect(findDossier("constructor")).toBeUndefined();
  });
});
