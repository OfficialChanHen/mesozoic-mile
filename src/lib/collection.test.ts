import { describe, expect, test } from "vitest";
import { dossiers, findDossier } from "@/data/dossiers";
import { aliveWith, entries, relativesOf } from "./collection";
import { matching, noFilters, readFilters, writeFilters, type Filters } from "./filters";

const names = (filters: Partial<Filters>) => matching(entries, { ...noFilters, ...filters }).map((entry) => entry.name);

describe("searching", () => {
  test("no filters show everyone", () => expect(names({})).toHaveLength(dossiers.length));

  test("part of a name is enough, whatever the case, spaces or accents", () => {
    expect(names({ q: "  TRICER " })).toEqual(["Triceratops"]);
    expect(names({ q: "véloci" })).toEqual(["Velociraptor"]);
    expect(names({ q: "raptor" })).toEqual(expect.arrayContaining(["Velociraptor", "Utahraptor", "Microraptor"]));
  });

  test("names people actually type are understood", () => {
    for (const q of ["T. rex", "t-rex", "trex", "Tyrannosaurus rex"]) expect(names({ q }), q).toEqual(["Tyrannosaurus"]);
    expect(names({ q: "brontosaurus" })).toEqual(["Apatosaurus"]);
  });

  test("a small misspelling still finds the animal", () => {
    expect(names({ q: "velocaraptor" })).toEqual(["Velociraptor"]);
    expect(names({ q: "stegasaurus" })).toEqual(["Stegosaurus"]);
    expect(names({ q: "triceratop" })).toEqual(["Triceratops"]);
  });

  test("a country finds what was dug up there", () => expect(names({ q: "mongolia" })).toEqual(expect.arrayContaining(["Velociraptor", "Protoceratops", "Gallimimus"])));

  test("nonsense finds nothing", () => expect(names({ q: "xyzzy" })).toEqual([]));
});

describe("filtering", () => {
  test("filters combine", () => {
    const found = matching(entries, { ...noFilters, period: "Jurassic", eats: "plants", place: "Africa" });
    expect(found.map((entry) => entry.name)).toEqual(expect.arrayContaining(["Kentrosaurus", "Giraffatitan", "Massospondylus"]));
    for (const entry of found) expect([entry.period, entry.eats, entry.places.includes("Africa")]).toEqual(["Jurassic", "plants", true]);
  });

  test("the address remembers the filters, and ignores what it doesn't know", () => {
    const filters: Filters = { ...noFilters, q: "t. rex", period: "Cretaceous", kind: "theropod" };
    expect(readFilters(new URLSearchParams(writeFilters(filters)))).toEqual(filters);
    expect(writeFilters(noFilters)).toBe("");
    expect(readFilters(new URLSearchParams("period=Devonian&eats=constructor&q=x"))).toEqual({ ...noFilters, q: "x" });
  });
});

describe("the collection", () => {
  test("covers about 60 animals, every period and every continent", () => {
    expect(dossiers.length).toBeGreaterThanOrEqual(58);
    expect(new Set(entries.map((entry) => entry.period))).toEqual(new Set(["Triassic", "Jurassic", "Cretaceous", "Paleogene"]));
    expect(new Set(entries.flatMap((entry) => entry.places)).size).toBe(7);
  });

  test("runs from oldest to youngest", () => entries.slice(1).forEach((entry, i) => expect(entry.from).toBeLessThanOrEqual(entries[i].from)));
});

describe("company", () => {
  const alive = (slug: string) => aliveWith(findDossier(slug)!).map(({ slug }) => slug);

  test("only animals whose dates overlap were alive together", () => {
    expect(alive("tyrannosaurus")).toEqual(expect.arrayContaining(["triceratops", "ankylosaurus", "edmontosaurus", "carnotaurus"]));
    expect(alive("tyrannosaurus")).not.toContain("stegosaurus");
    expect(alive("tyrannosaurus")).not.toContain("tyrannosaurus");
    expect(alive("tsidiiyazhi")).toEqual([]);
  });

  test("it goes both ways", () => {
    for (const { slug } of dossiers) for (const other of alive(slug)) expect(alive(other), `${slug} and ${other}`).toContain(slug);
  });

  test("relatives in the collection link to each other", () => {
    for (const dossier of dossiers)
      for (const relative of relativesOf(dossier)) {
        const other = findDossier(relative.name.toLowerCase());
        if (other) expect(relativesOf(other).map(({ name }) => name), `${other.name} and ${dossier.name}`).toContain(dossier.name);
      }
  });
});
