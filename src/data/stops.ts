export type Stop = {
  /** Also the address: /#spinosaurus */
  id: string;
  ma: number;
  title: string;
  place: string;
  story: string;
  /** Dossier slugs of the animals standing here. */
  animals: string[];
};

export const stops: Stop[] = [
  {
    id: "start",
    ma: 251.9,
    title: "Walk the age of dinosaurs",
    place: "Pangaea",
    story: "186 million years, laid out as one mile. It starts just after the worst extinction on record, with the land nearly empty and no dinosaurs yet.",
    animals: [],
  },
  {
    id: "euparkeria",
    ma: 247,
    title: "Before the dinosaurs",
    place: "South Africa",
    story: "Euparkeria isn't a dinosaur. It is a close relative of the reptiles that gave rise to them, and to crocodiles, pterosaurs and birds.",
    animals: ["euparkeria"],
  },
  {
    id: "eoraptor",
    ma: 231,
    title: "The first dinosaurs",
    place: "Argentina",
    story: "Eoraptor was about 1.2 meters long. It shared this valley with Herrerasaurus, a hunter four times its length. Dinosaurs were still rare here.",
    animals: ["eoraptor", "herrerasaurus"],
  },
  {
    id: "plateosaurus",
    ma: 210,
    title: "The first giants",
    place: "Germany",
    story: "Twenty million years on, plant-eaters have grown long necks and up to four tonnes of body. Liliensternus may have hunted them.",
    animals: ["plateosaurus", "liliensternus"],
  },
  {
    id: "eruptions",
    ma: 201.4,
    title: "Pangaea tears open",
    place: "Central Atlantic",
    story: "Lava floods millions of square kilometers as the supercontinent splits. Most of the dinosaurs' big reptile rivals die out. Dinosaurs don't.",
    animals: [],
  },
  {
    id: "dilophosaurus",
    ma: 186,
    title: "Hunters get big",
    place: "Arizona",
    story: "With the rivals gone, meat-eating dinosaurs fill the gap. At 7 meters, Dilophosaurus is the largest land animal known from its time in North America.",
    animals: ["dilophosaurus", "scutellosaurus"],
  },
  {
    id: "brachiosaurus",
    ma: 152,
    title: "The land of giants",
    place: "Western United States",
    story: "Brachiosaurus browses treetops that nothing else can reach. Young Stegosaurus travel with adults, whose tail spikes have left holes in Allosaurus bones.",
    animals: ["brachiosaurus", "stegosaurus", "allosaurus"],
  },
  {
    id: "archaeopteryx",
    ma: 150,
    title: "Feathers take off",
    place: "Southern Germany",
    story: "On islands in a warm, shallow sea lives a dinosaur the size of a magpie. It has teeth, claws, a bony tail and full wings.",
    animals: ["archaeopteryx"],
  },
  {
    id: "iguanodon",
    ma: 125,
    title: "The first flowers",
    place: "Belgium",
    story: "Flowering plants are new and still rare. Iguanodon wanders past them on two legs or four, with a spike for each thumb.",
    animals: ["iguanodon"],
  },
  {
    id: "spinosaurus",
    ma: 97,
    title: "A river monster",
    place: "Morocco and Egypt",
    story: "North Africa is a land of huge rivers. Spinosaurus hunts fish here, with a crocodile's snout and a sail as tall as a person.",
    animals: ["spinosaurus"],
  },
  {
    id: "velociraptor",
    ma: 73,
    title: "Raptors in the dunes",
    place: "Mongolia",
    story: "The real Velociraptor was feathered and weighed less than 20 kilograms. One died locked in a fight with a Protoceratops, and both were buried.",
    animals: ["velociraptor", "protoceratops"],
  },
  {
    id: "tyrannosaurus",
    ma: 67,
    title: "The last kings",
    place: "Western North America",
    story: "Tyrannosaurus and Triceratops share the last forests. T. rex lived closer in time to you than to Stegosaurus, nearly half a mile back.",
    animals: ["tyrannosaurus", "triceratops"],
  },
  {
    id: "impact",
    ma: 66,
    title: "The last day",
    place: "Western North America",
    story: "An asteroid 10 to 15 kilometers wide falls on Mexico, and the mile ends. Three in four species die out, these two among them.",
    animals: ["edmontosaurus", "ankylosaurus"],
  },
  {
    id: "birds",
    ma: 62.5,
    title: "The survivors",
    place: "New Mexico, United States",
    story: "Forty steps past the mile, some dinosaurs are still here: birds. Tsidiiyazhi is one of the first known from after the impact.",
    animals: ["tsidiiyazhi"],
  },
];
