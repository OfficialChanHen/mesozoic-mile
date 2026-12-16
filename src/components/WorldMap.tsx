import type { Period } from "@/data/periods";
import { continentOf, continents, MAP, project, type Continent, type LngLat } from "@/lib/map";

export type Pin = { period: Period["name"]; sites: LngLat[] };

type Props = { pins: Pin[]; place?: Continent | ""; onPick?: (continent: Continent) => void };

/**
 * Where fossils were found, on today's continents, in the color of their period.
 * Always set beside text that says the same, so it's hidden from screen readers.
 */
export function WorldMap({ pins, place = "", onPick }: Props) {
  return (
    <svg className="map" viewBox={`0 0 ${MAP.width} ${MAP.height}`} aria-hidden="true" data-picks={onPick ? true : undefined} data-testid="map">
      {continents.map((name) => (
        <use key={name} href={`/map.svg#${name.toLowerCase().replace(" ", "-")}`} data-continent={name} data-faded={(place && place !== name) || undefined} onClick={onPick && (() => onPick(name))} />
      ))}
      {pins.flatMap(({ period, sites }) =>
        sites
          .filter((site) => !place || continentOf(site) === place)
          .map((site) => {
            const [cx, cy] = project(site);
            return <circle key={`${period} ${site}`} className={period.toLowerCase()} cx={cx} cy={cy} />;
          }),
      )}
    </svg>
  );
}
