"use client";

import { useState } from "react";
import { WorldMap, type Then } from "@/components/WorldMap";
import type { Period } from "@/data/periods";
import type { LngLat } from "@/lib/map";

type Props = { period: Period["name"]; sites: LngLat[]; then: Then };

/** A dossier's map, shown on today's continents or on those the animal knew. */
export function FoundMap({ period, sites, then }: Props) {
  const [showThen, setShowThen] = useState(false);
  const sides = [
    { label: "Today", past: false },
    { label: `${then.ma} million years ago`, past: true },
  ];
  return (
    <>
      <WorldMap pins={[{ period, sites }]} then={then} showThen={showThen} />
      <fieldset role="radiogroup" className="segments">
        <legend>Show the continents</legend>
        <div className="segments-track">
          {sides.map(({ label, past }) => (
            <label key={label}>
              <input type="radio" name="continents" checked={showThen === past} onChange={() => setShowThen(past)} />
              <span>{label}</span>
            </label>
          ))}
          <span className="segments-thumb" />
        </div>
      </fieldset>
      <div className="map-notes aside">
        <p data-hidden={showThen || undefined}>Today&apos;s continents. They have drifted since.</p>
        <p data-hidden={!showThen || undefined}>Modern coastlines, moved. The real ones differed.</p>
      </div>
    </>
  );
}
