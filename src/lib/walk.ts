import { MILE_END, MILE_START, PALEOGENE, periods, type Period } from "@/data/periods";

/** Progress is measured in stops: 2.5 is halfway from stop 2 to stop 3. */
export function clampProgress(progress: number, count: number) {
  if (Number.isNaN(progress)) return 0;
  return Math.min(Math.max(progress, 0), count - 1);
}

export const nearestStop = (progress: number, count: number) => Math.round(clampProgress(progress, count));

export function maAt(progress: number, dates: number[]) {
  const p = clampProgress(progress, dates.length);
  const i = Math.min(Math.floor(p), dates.length - 2);
  return dates[i] + (dates[i + 1] - dates[i]) * (p - i);
}

/** The Mesozoic is one mile long. Later dates lie past its end. */
export const milesWalked = (ma: number) => (MILE_START - ma) / (MILE_START - MILE_END);

export const periodAt = (ma: number): Period => (ma < MILE_END ? PALEOGENE : (periods.findLast((period) => ma <= period.from) ?? periods[0]));

export const formatMa = (ma: number) => String(Math.round(ma * 10) / 10);

/** How near a stop has to be, as a share of the way to the next, before it pulls the visitor in. */
const PULL = 0.18;

/** Where the walk settles once scrolling stops: on a stop that's close, otherwise right where it is. */
export function restingPoint(progress: number, count: number) {
  const p = clampProgress(progress, count);
  const stop = Math.round(p);
  return Math.abs(p - stop) <= PULL ? stop : p;
}

/** The stop an arrow leads to. From between two stops, that's the one on either side. */
export function stepFrom(progress: number, by: 1 | -1, count: number) {
  const from = restingPoint(progress, count);
  return clampProgress(by > 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1, count);
}

/** Where a sideways swipe lands: the next stop that way, or farther if it was dragged past that. */
export function swipeTo(from: number, at: number, by: 1 | -1, count: number) {
  const next = stepFrom(from, by, count);
  return by > 0 ? Math.max(next, nearestStop(at, count)) : Math.min(next, nearestStop(at, count));
}

/** Sideways position of a caption: 0 in place, 1 next in line on the right, -1 gone to the left. */
export function swipe(index: number, progress: number) {
  const ahead = index - progress;
  const t = Math.min(Math.max((Math.abs(ahead) - 0.22) / 0.56, 0), 1);
  return t && Math.sign(ahead) * Math.max(t * t * (3 - 2 * t), Math.abs(ahead) > 1 ? Math.abs(ahead) : 0);
}

/** The address of a stop. The first one is the front page itself. */
export const stopHref = (index: number, stops: { id: string }[]) => (index ? `/#${stops[index].id}` : "/");
