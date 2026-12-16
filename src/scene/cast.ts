/** Turned a little towards the visitor, as in a museum diorama. */
const FACING_RIGHT = -0.42;
const FACING_LEFT = Math.PI + 0.42;

/** [species, real length in meters, x from the stop, z, turn] */
export type Actor = [slug: string, meters: number, x: number, z: number, turn: number];
export const casts: Record<string, Actor[]> = {
  euparkeria: [["euparkeria", 0.6, 0, 0, FACING_RIGHT]],
  eoraptor: [["eoraptor", 1.25, 0, 0, FACING_RIGHT], ["eoraptor", 1, 5.5, -6, FACING_LEFT + 0.5]],
  plateosaurus: [["plateosaurus", 8, 0, 0, FACING_RIGHT], ["plateosaurus", 7, -11, -14, 0.1], ["plateosaurus", 5, 10, -19, -0.2]],
  dilophosaurus: [["dilophosaurus", 7, 0, 0, FACING_RIGHT]],
  brachiosaurus: [["brachiosaurus", 22, -3, -5, FACING_RIGHT + 0.1], ["stegosaurus", 9, 7, 2, FACING_RIGHT], ["brachiosaurus", 20, 11, -29, FACING_LEFT]],
  archaeopteryx: [["archaeopteryx", 0.5, 0, 0, FACING_RIGHT]],
  iguanodon: [["iguanodon", 10, 0, 0, FACING_RIGHT], ["iguanodon", 9, 13, -15, FACING_RIGHT - 0.2]],
  spinosaurus: [["spinosaurus", 14, 0, 0, FACING_RIGHT]],
  velociraptor: [["velociraptor", 2, 0, 0, FACING_RIGHT]],
  tyrannosaurus: [["tyrannosaurus", 12.4, -6, -0.5, FACING_RIGHT], ["triceratops", 8.5, 6.2, 1, FACING_LEFT]],
};

/** Animals from one stop never share the view at the next: they lived millions of years apart. */
export const onStage = (stop: number, progress: number) => Math.abs(progress - stop) < 0.9;
