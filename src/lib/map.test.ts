import { describe, expect, test } from "vitest";
import { continentOf, MAP, project, unproject } from "./map";

describe("the map", () => {
  test("the middle of the world is the middle of the map, and the corners stay inside it", () => {
    expect(project([0, 0])).toEqual([MAP.width / 2, MAP.height / 2]);
    for (const point of [[-180, 0], [180, 0], [0, 90], [0, -90]] as const) {
      const [x, y] = project(point);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(MAP.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(MAP.height);
    }
  });

  test("north is up and east is right", () => {
    expect(project([0, 50])[1]).toBeLessThan(project([0, 10])[1]);
    expect(project([90, 20])[0]).toBeGreaterThan(project([10, 20])[0]);
  });

  test("a point can be read back off the map, and nothing is read outside the world", () => {
    const [lng, lat] = unproject(project([103.5, 44]))!;
    expect(lng).toBeCloseTo(103.5, 3);
    expect(lat).toBeCloseTo(44, 3);
    expect(unproject([2, 2])).toBeNull();
  });

  test.each([
    ["North America", [-106, 42]], ["North America", [-42, 72]], ["North America", [-85, 12]], ["South America", [-69, -39]], ["South America", [-60, 8]],
    ["Europe", [-1, 51]], ["Europe", [-5, 36.5]], ["Europe", [14, 37.5]], ["Europe", [-19, 65]], ["Africa", [9, 36.5]], ["Africa", [39, -10]], ["Africa", [29, 28]], ["Africa", [47, 8]],
    ["Asia", [45, 25]], ["Asia", [35, 39]], ["Asia", [104, 44]], ["Asia", [-172, 65]], ["Asia", [102, 0]], ["Australia", [143, -22]], ["Australia", [142, -6]], ["Antarctica", [166, -84]],
  ] as const)("%s holds %j", (continent, point) => expect(continentOf(point)).toBe(continent));
});
