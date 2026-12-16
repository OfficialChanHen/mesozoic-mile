import type { CSSProperties } from "react";
import { allPeriods, MILE_END, MILE_START } from "@/data/periods";
import { stops } from "@/data/stops";
import { formatMa, milesWalked, periodAt } from "@/lib/walk";

const at = (ma: number, rest: CSSProperties = {}) => ({ "--at": MILE_START - ma, ...rest }) as CSSProperties;
const tens = Array.from({ length: 20 }, (_, i) => 250 - i * 10);

type Props = { ma: number; ends: { start: boolean; end: boolean }; onStep: (by: 1 | -1) => void };

/** A tape measure of time that slides under a fixed needle. */
export function Ruler({ ma, ends, onStep }: Props) {
  return (
    <div className="ruler">
      <button type="button" aria-label="Previous stop" disabled={ends.start} onClick={() => onStep(-1)}>
        <Arrow />
      </button>
      <p className="readout" data-testid="readout">
        <strong>{formatMa(ma)}</strong> million years ago
        <span>
          <b className={`band ${periodAt(ma).name.toLowerCase()}`}>{periodAt(ma).name}</b> {milesWalked(ma).toFixed(2)} {ma < MILE_END ? "miles" : "mile"} walked
        </span>
      </p>
      <button type="button" aria-label="Next stop" disabled={ends.end} onClick={() => onStep(1)} className="next">
        <Arrow />
      </button>
      <div className="tape" aria-hidden="true">
        <div className="tape-strip">
          {allPeriods.map((period) => (
            <span key={period.name} className={`tape-band ${period.name.toLowerCase()}`} style={at(period.from, { "--span": period.from - period.to } as CSSProperties)} />
          ))}
          {tens.map((ten) => (
            <span key={ten} className="tape-ten" style={at(ten)}>
              {ten}
            </span>
          ))}
          {stops.map((stop) => (
            <span key={stop.id} className="tape-pin" data-pin={stop.id} style={at(stop.ma)} />
          ))}
          <span className="tape-end" style={at(MILE_END)} />
        </div>
        <span className="needle" data-testid="needle" />
      </div>
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 5 L8 12 L15 19" />
  </svg>
);
