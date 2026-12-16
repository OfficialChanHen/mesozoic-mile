/** Boundary dates from the International Chronostratigraphic Chart, in millions of years ago. */
export type Period = { name: "Triassic" | "Jurassic" | "Cretaceous" | "Paleogene"; from: number; to: number };

export const MILE_START = 251.9;
export const MILE_END = 66;

/** The three periods of the age of dinosaurs, which make up the mile. */
export const periods: Period[] = [
  { name: "Triassic", from: MILE_START, to: 201.4 },
  { name: "Jurassic", from: 201.4, to: 143.1 },
  { name: "Cretaceous", from: 143.1, to: MILE_END },
];

/** What came next. It ran on to 23 million years ago; only its first days are on the walk. */
export const PALEOGENE: Period = { name: "Paleogene", from: MILE_END, to: 62 };

export const allPeriods = [...periods, PALEOGENE];
