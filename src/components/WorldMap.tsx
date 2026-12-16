import type { Period } from "@/data/periods";
import { continentOf, continents, MAP, project, type Continent, type LngLat } from "@/lib/map";

export type Pin = { period: Period["name"]; sites: LngLat[] };

/** The same sites in the animal's own time, on the land as it was then. */
export type Then = { ma: number; sites: LngLat[] };

type Props = { pins: Pin[]; place?: Continent | ""; onPick?: (continent: Continent) => void; then?: Then; showThen?: boolean };

/**
 * Where fossils were found, in the color of their period, on today's continents or on those of the time.
 * Always set beside text that says the same, so it's hidden from screen readers.
 */
export function WorldMap({ pins, place = "", onPick, then, showThen = false }: Props) {
  return (
    <svg className="map" viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" data-picks={onPick ? true : undefined} data-testid="map">
      <g data-land="now" data-hidden={showThen || undefined}>
        {continents.map((name) => (
          <use key={name} href={`/map.svg#${name.toLowerCase().replace(" ", "-")}`} data-continent={name} data-faded={(place && place !== name) || undefined} onClick={onPick && (() => onPick(name))} />
        ))}
      </g>
      {then && <use href={`/then/${then.ma}.svg#land`} data-land="then" data-hidden={!showThen || undefined} />}
      {pins.flatMap(({ period, sites }) =>
        sites
          .filter((site) => !place || continentOf(site) === place)
          .map((site, i) => {
            const [x, y] = project(showThen && then ? then.sites[i] : site);
            return <circle key={`${period} ${site}`} className={period.toLowerCase()} style={{ transform: `translate(${x}px, ${y}px)` }} />;
          }),
      )}
    </svg>
  );
}
