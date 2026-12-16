import { cretaceous } from "./dossiers/cretaceous";
import { jurassic } from "./dossiers/jurassic";
import type { Dossier } from "./dossiers/record";
import { triassic } from "./dossiers/triassic";

export type { Dossier };

/** The day every record below was checked against its sources. */
export const CHECKED = "December 16, 2026";

/** Oldest first. */
export const dossiers: Dossier[] = [...triassic, ...jurassic, ...cretaceous].sort((a, b) => b.from - a.from);

export const findDossier = (slug: string) => dossiers.find((dossier) => dossier.slug === slug);
