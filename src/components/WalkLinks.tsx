"use client";

import Link from "next/link";
import { stops } from "@/data/stops";
import { useRememberedPlace } from "@/lib/place";
import { formatMa, maAt, nearestStop, stopHref } from "@/lib/walk";

const dates = stops.map((stop) => stop.ma);

/** Stays within thumb reach on every page opened from the walk. */
export function BackToWalk() {
  const place = useRememberedPlace();
  if (place === null) return null;
  return (
    <Link href={stopHref(nearestStop(place, stops.length), stops)} className="back-to-walk">
      <strong>Back to the walk</strong>
      <span>{formatMa(maAt(place, dates))} million years ago</span>
    </Link>
  );
}

/** Leads to a stop, unless the way back already does. */
export function SeeOnWalk({ stop, label }: { stop: string; label: string }) {
  const place = useRememberedPlace();
  const index = stops.findIndex(({ id }) => id === stop);
  if (place !== null && nearestStop(place, stops.length) === index) return null;
  return (
    <div className="actions">
      <Link href={stopHref(index, stops)} className="button">
        {label}
      </Link>
    </div>
  );
}
