import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { stops, type Stop } from "@/data/stops";

/** Spelled out here so the walk doesn't have to load every dossier. */
const nameOf = (slug: string) => slug[0].toUpperCase() + slug.slice(1);

type Props = { stop: Stop; index: number; onStart: () => void };

export function Caption({ stop, index, onStart }: Props) {
  const Heading = index === 0 ? "h1" : "h2";
  return (
    <li className="caption" style={{ "--away": index } as CSSProperties}>
      <Image className="caption-still" src={`/stills/${stop.id}.webp`} alt="" width={1200} height={675} />
      <div className="caption-title">
        <Heading>{stop.title}</Heading>
        {index > 0 && <p className="place">{stop.place}</p>}
      </div>
      <p className="story">{stop.story}</p>
      <div className="caption-links" data-many={stop.animals.length > 2 || undefined}>
        {index === 0 && (
          <a
            href={`#${stops[1].id}`}
            className="button"
            onClick={(event) => {
              event.preventDefault();
              onStart();
            }}
          >
            Start walking
          </a>
        )}
        {stop.animals.length > 0 && stop.animals.length < 3 && <span>Meet</span>}
        {stop.animals.map((slug) => (
          <Link key={slug} href={`/dinosaurs/${slug}`} className="button">
            {nameOf(slug)}
          </Link>
        ))}
        {index === stops.length - 1 && (
          <Link href="/dinosaurs" className="button">
            Meet them all
          </Link>
        )}
      </div>
    </li>
  );
}
