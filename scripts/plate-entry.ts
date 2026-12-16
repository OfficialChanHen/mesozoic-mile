import * as THREE from "three";
import { buildCreature } from "../src/scene/creature";
import { buildPerson } from "../src/scene/person";
import { everySpecies } from "../src/scene/gallery";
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
Object.assign(window, { shots });
