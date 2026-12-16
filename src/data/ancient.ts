import type { LngLat } from "@/lib/map";
import sites from "./ancient-sites.json";

/** Where each animal's fossil sites were in its own time. Written by `npm run map`. */
export const ancientSites = sites as unknown as Record<string, { ma: number; sites: LngLat[] }>;
