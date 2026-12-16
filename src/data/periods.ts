/** Boundary dates from the International Chronostratigraphic Chart, in millions of years ago. */
export type Period = { name: "Triassic" | "Jurassic" | "Cretaceous"; from: number; to: number };

export const MILE_START = 251.9;
export const MILE_END = 66;

export const periods: Period[] = [
  { name: "Triassic", from: MILE_START, to: 201.4 },
  { name: "Jurassic", from: 201.4, to: 143.1 },
  { name: "Cretaceous", from: 143.1, to: MILE_END },
];
