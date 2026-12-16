import type { LngLat } from "@/lib/map";
import type { Food, Kind } from "../kinds";

export type Dossier = {
  slug: string;
  name: string;
  dinosaur: boolean;
  say: string;
  /** What the name means, as a nickname: "The swift thief". */
  meaning: string;
  group: string;
  kind: Kind;
  eats: Food;
  /** Rough places its fossils come from, for the map. */
  sites: LngLat[];
  /** Millions of years ago, oldest first. Equal when only one date is known. */
  from: number;
  to: number;
  /** Said beside the dates when they are shaky. */
  dateNote?: string;
  /** Meters, smallest and largest adult estimates. */
  length: [number, number];
  weight: string;
  diet: string;
  found: string;
  home: string;
  relatives: { name: string; note: string }[];
  fact: string;
  sources: { label: string; href: string }[];
};

export const wikipedia = (page: string) => ({ label: `Wikipedia: ${page.replaceAll("_", " ")}`, href: `https://en.wikipedia.org/wiki/${page}` });
