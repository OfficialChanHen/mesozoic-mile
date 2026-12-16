import * as THREE from "three";
import { buildCreature } from "../src/scene/creature";
import { buildPerson } from "../src/scene/person";
import { everySpecies } from "../src/scene/gallery";
import { dossiers } from "../src/data/dossiers";
import { periods, PALEOGENE } from "../src/data/periods";
import { describeRange } from "../src/lib/describe";
import { periodAt } from "../src/lib/walk";
import { stops } from "../src/data/stops";
import { biomeAt } from "../src/scene/biomes";
import { createWorld } from "../src/scene/world";

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;

function render(geometry: THREE.BufferGeometry, view: "plate" | "side") {
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh, new THREE.HemisphereLight("#dfeaf2", "#8a7a5c", 1.7));
  const sun = new THREE.DirectionalLight("#fff1d8", 2.6);
  sun.position.set(6, 12, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.002;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 });
  scene.add(sun);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());

  if (view === "side") {
    const width = 720;
    const height = Math.round((width * size.y) / size.x);
    const camera = new THREE.OrthographicCamera(-size.x / 2, size.x / 2, size.y / 2, -size.y / 2, 0.1, 60);
    camera.position.set(centre.x, centre.y, 30);
    renderer.setSize(width, height);
    renderer.render(scene, camera);
  } else {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.28 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const aspect = 3 / 2;
    const camera = new THREE.PerspectiveCamera(22, aspect, 0.1, 200);
    const reach = Math.max(size.x / aspect, size.y * 1.12) * 0.5;
    const distance = reach / Math.tan((11 * Math.PI) / 180) + 2;
    camera.position.set(centre.x + distance * 0.42, centre.y + distance * 0.16, distance * 0.9);
    camera.lookAt(centre.x, centre.y - 0.1, 0);
    renderer.setSize(1200, 800);
    renderer.render(scene, camera);
  }
  return renderer.domElement.toDataURL("image/webp", 0.86);
}

const shots: Record<string, () => string | Promise<string>> = { "side/person": () => render(buildPerson(), "side") };
for (const [slug, spec] of Object.entries(everySpecies)) {
  shots[`plates/${slug}`] = () => render(buildCreature(spec), "plate");
  shots[`side/${slug}`] = () => render(buildCreature(spec), "side");
}

/** The walk as a visitor sees it: the landscape over its sky. */
async function view(progress: number, width: number, height: number) {
  const canvas = document.createElement("canvas");
  const world = await createWorld(canvas);
  world.resize(width, height);
  world.draw(progress, 2);
  const [top, horizon] = biomeAt(progress).sky;
  const picture = Object.assign(document.createElement("canvas"), { width, height });
  const context = picture.getContext("2d")!;
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, top);
  sky.addColorStop(0.62, horizon);
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  context.drawImage(canvas, 0, 0, width, height);
  world.dispose();
  return picture;
}
stops.forEach((stop, i) => {
  shots[`stills/${stop.id}`] = async () => (await view(i, 1200, 675)).toDataURL("image/webp", 0.8);
});

/** The picture shown when the site is shared. */
shots["share.png"] = async () => {
  const picture = await view(11, 1200, 630);
  const context = picture.getContext("2d")!;
  context.fillStyle = "#4b301f";
  context.fillRect(0, 0, 1200, 132);
  ["#812b92", "#34b2c9", "#7fc64e"].forEach((color, i) => {
    context.fillStyle = color;
    context.fillRect(i * 400, 132, 400, 14);
  });
  context.fillStyle = "#f7eedb";
  context.font = "800 64px Sign";
  context.textBaseline = "middle";
  context.fillText("Mesozoic Mile", 48, 70);
  context.font = "500 34px Sign";
  context.textAlign = "right";
  context.fillText("Walk the age of dinosaurs", 1152, 72);
  return picture.toDataURL("image/png");
};

const picture = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
};
/** The part of a picture that isn't empty: left, top, width and height. */
function bounds(image: HTMLImageElement) {
  const { width, height } = image;
  const context = Object.assign(document.createElement("canvas"), { width, height }).getContext("2d")!;
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 12) continue;
    const [x, y] = [((i - 3) / 4) % width, Math.floor((i - 3) / 4 / width)];
    [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
  }
  return [left, top, right - left, bottom - top] as const;
}
/** Each period's color, and the pale wash its animals stand on. The same as in globals.css. */
const colors = { Triassic: ["#812b92", "#d9c9dd"], Jurassic: ["#34b2c9", "#bfdfe5"], Cretaceous: ["#7fc64e", "#cfe3c0"], Paleogene: ["#fd9a52", "#f6d9c0"] };

/** The picture shown when a dossier is shared: the animal over a trail sign with its name. */
for (const dossier of dossiers)
  shots[`share/${dossier.slug}.jpg`] = async () => {
    const model = await picture(render(buildCreature(everySpecies[dossier.slug]), "plate"));
    const period = periodAt(dossier.from);
    const [, wash] = colors[period.name];
    const canvas = Object.assign(document.createElement("canvas"), { width: 1200, height: 630 });
    const context = canvas.getContext("2d")!;
    const fill = (style: string, x: number, y: number, width: number, height: number) => {
      context.fillStyle = style;
      context.fillRect(x, y, width, height);
    };
    fill(wash, 0, 0, 1200, 630);
    const sign = 448;
    const [left, top, wide, high] = bounds(model);
    const scale = Math.min(1060 / wide, (sign - 70) / high);
    context.drawImage(model, left, top, wide, high, (1200 - wide * scale) / 2, (sign - 22 - high * scale) / 2, wide * scale, high * scale);
    fill("#4b301f", 0, sign, 1200, 630 - sign);
    // The mile, with the animal's own period at full height.
    const [from, to] = [periods[0].from, PALEOGENE.to];
    for (const p of [...periods, PALEOGENE]) {
      const [x, end] = [p.from, p.to].map((ma) => Math.round(((from - ma) / (from - to)) * 1200));
      const band = p === period ? 22 : 8;
      fill(colors[p.name][0], x, sign - band, end - x, band);
    }
    context.fillStyle = "#f7eedb";
    context.textBaseline = "alphabetic";
    context.font = "800 84px Sign";
    context.fillText(dossier.name, 52, 538);
    context.font = "500 34px Sign";
    context.fillText(`${period.name}, ${describeRange(dossier.from, dossier.to)}`, 54, 594);
    context.textAlign = "right";
    context.font = "700 30px Sign";
    context.fillText("Mesozoic Mile", 1148, 594);
    return canvas.toDataURL("image/jpeg", 0.86);
  };
Object.assign(window, { shots });
