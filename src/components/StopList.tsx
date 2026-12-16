"use client";

import { allPeriods } from "@/data/periods";
import { stops } from "@/data/stops";
import { formatMa, periodAt } from "@/lib/walk";

export function StopList({ current }: { current: number }) {
  return (
    <>
      <button type="button" popoverTarget="all-stops">
        All stops
      </button>
      <nav id="all-stops" aria-label="All stops" popover="auto" className="stop-list">
        {allPeriods.map((period) => (
          <section key={period.name} aria-labelledby={`stops-${period.name}`}>
            <h2 id={`stops-${period.name}`} className={`band ${period.name.toLowerCase()}`}>
              {period.name}
            </h2>
            <ul>
              {stops.map(
                (stop, i) =>
                  periodAt(stop.ma) === period && (
                    <li key={stop.id}>
                      <a href={`#${stop.id}`} aria-current={i === current ? "step" : undefined} onClick={() => document.getElementById("all-stops")?.hidePopover()}>
                        <span>{stop.title}</span>
                        <span className="date">{formatMa(stop.ma)}</span>
                      </a>
                    </li>
                  ),
              )}
            </ul>
          </section>
        ))}
        <p className="note">Dates are in millions of years ago.</p>
      </nav>
    </>
  );
}
