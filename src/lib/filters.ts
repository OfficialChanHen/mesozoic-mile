import type { Dossier } from "@/data/dossiers";
import { foods, kinds, type Food, type Kind } from "@/data/kinds";
import { allPeriods, type Period } from "@/data/periods";
import { continents, type Continent } from "./map";

/** What the list of dossiers needs to know about an animal, without the rest of its dossier. */
export type Entry = Pick<Dossier, "slug" | "name" | "from" | "to" | "found" | "eats" | "kind" | "sites"> & { period: Period["name"]; places: Continent[] };

export type Filters = { q: string; period: Period["name"] | ""; place: Continent | ""; eats: Food | ""; kind: Kind | "" };
export const noFilters: Filters = { q: "", period: "", place: "", eats: "", kind: "" };

const choices: Record<Exclude<keyof Filters, "q">, readonly string[]> = { period: allPeriods.map(({ name }) => name), place: continents, eats: Object.keys(foods), kind: Object.keys(kinds) };

export function readFilters(params: URLSearchParams): Filters {
  const known = Object.entries(choices).map(([key, options]) => [key, options.includes(params.get(key) ?? "") ? params.get(key) : ""]);
  return { q: params.get("q") ?? "", ...Object.fromEntries(known) };
}

export const writeFilters = (filters: Filters) => new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();

/** Letters only, so "T. rex", "t-rex" and "TREX" are the same. */
const plain = (text: string) => text.normalize("NFD").toLowerCase().replace(/[^a-z]/g, "");

/** Names people use that aren't the name on the dossier. */
const alsoCalled: Record<string, string> = { tyrannosaurus: "tyrannosaurusrex trex", apatosaurus: "brontosaurus" };

/** How many letters have to change to turn one word into another. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

function search(list: Entry[], typed: string) {
  const q = plain(typed);
  if (!q) return list;
  const named = list.filter(({ slug }) => slug.includes(q) || alsoCalled[slug]?.split(" ").some((name) => name.includes(q)));
  if (named.length) return named;
  const found = q.length > 3 ? list.filter((entry) => plain(entry.found).includes(q)) : [];
  if (found.length || q.length < 6) return found;
  return list.filter(({ slug }) => distance(q, slug) <= 2);
}

export const matching = (list: Entry[], { q, period, place, eats, kind }: Filters) =>
  search(list, q).filter((entry) => (!period || entry.period === period) && (!place || entry.places.includes(place)) && (!eats || entry.eats === eats) && (!kind || entry.kind === kind));
