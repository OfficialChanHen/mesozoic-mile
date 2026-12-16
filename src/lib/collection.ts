import { dossiers, type Dossier } from "@/data/dossiers";
import type { Entry } from "./filters";
import { continentOf, type LngLat } from "./map";
import { periodAt } from "./walk";

const placesOf = (sites: LngLat[]) => [...new Set(sites.map(continentOf))];

export const entries: Entry[] = dossiers.map(({ slug, name, from, to, found, eats, kind, sites }) => ({ slug, name, from, to, found, eats, kind, sites, period: periodAt(from).name, places: placesOf(sites) }));

/** Everyone whose dates overlap, neighbors from the same continents first. */
export function aliveWith(dossier: Dossier) {
  const home = placesOf(dossier.sites);
  return entries
    .filter((other) => other.slug !== dossier.slug && other.from >= dossier.to && other.to <= dossier.from)
    .map((other) => ({ ...other, near: other.places.some((place) => home.includes(place)) }))
    .sort((a, b) => Number(b.near) - Number(a.near));
}

/** Its own list, then anyone in the collection that names it as a relative. */
export function relativesOf(dossier: Dossier) {
  const own = new Set(dossier.relatives.map(({ name }) => name));
  const others = dossiers.filter((other) => !own.has(other.name) && other.relatives.some(({ name }) => name === dossier.name));
  return [...dossier.relatives, ...others.map(({ name, found }) => ({ name, note: `from ${found.replace(/^(Northwestern|Northern|Southern|Western|Central)/, (word) => word.toLowerCase())}` }))];
}
