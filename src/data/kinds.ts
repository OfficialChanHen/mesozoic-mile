export const kinds = {
  theropod: "Theropods",
  raptor: "Raptors, birds and close kin",
  sauropod: "Long-necked plant-eaters",
  armored: "Armored and plated",
  horned: "Horned and dome-headed",
  ornithopod: "Duckbills and their kin",
  early: "Early forms",
} as const;
export type Kind = keyof typeof kinds;

export const foods = { meat: "Meat", fish: "Mostly fish", plants: "Plants", both: "Plants and meat" } as const;
export type Food = keyof typeof foods;
