"use client";

import { useState, type MouseEvent } from "react";
import { WorldMap, type Then } from "@/components/WorldMap";
import type { Period } from "@/data/periods";
import type { LngLat } from "@/lib/map";

type Props = { period: Period["name"]; sites: LngLat[]; then: Then };

/** A dossier's map, with a switch between today's continents and those the animal knew. */
export function FoundMap({ period, sites, then }: Props) {
  const [showThen, setShowThen] = useState(false);
  /** Tapping a label picks that side. Anywhere else flips the switch. */
  const onClick = (event: MouseEvent) => {
    const side = (event.target as Element).closest<HTMLElement>("[data-side]")?.dataset.side;
    setShowThen(side ? side === "then" : !showThen);
  };
  return (
    <>
      <WorldMap pins={[{ period, sites }]} then={then} showThen={showThen} />
      <button type="button" role="switch" aria-checked={showThen} aria-labelledby="map-then" className="switch" onClick={onClick}>
        <span data-side="now">Today</span>
        <span className="switch-track" />
        <span data-side="then" id="map-then">
          {then.ma} million years ago
        </span>
      </button>
      <div className="map-notes aside">
        <p data-hidden={showThen || undefined}>Today&apos;s continents. They have drifted since.</p>
        <p data-hidden={!showThen || undefined}>Modern coastlines, moved. The real ones differed.</p>
      </div>
    </>
  );
}
