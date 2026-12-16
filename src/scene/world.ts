import * as THREE from "three";
import { stops } from "@/data/stops";
import { between, biomeAt, biomes, type Plant } from "./biomes";
import { casts, onStage } from "./cast";
import { buildCreature } from "./creature";
import { buildLand, buildWater, heightAt, SPACING } from "./land";
import { Facets, noise } from "./mesh";
import { buildPlant } from "./plants";
import { species } from "./species";

export type World = {
  /** Draws the walk at a point measured in stops. `seconds` drives breathing and drifting. */
  draw: (progress: number, seconds: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const FOV = 30;
const IMPACT = stops.length - 1;
const ERUPTIONS = stops.findIndex((stop) => stop.id === "eruptions");

/** Evens out sizes so a half-meter animal and a 22-meter one can share a walk. */
const displayLength = (meters: number) => 3 * Math.sqrt(meters);

/** Lets the browser answer taps and scrolling between steps of the build. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

export async function createWorld(canvas: HTMLCanvasElement): Promise<World> {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog("#ffffff", 20, 130);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 320);

  const time = { value: 0 };
  const card = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const hide = swaying(time);
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });

  const fill = new THREE.HemisphereLight("#ffffff", "#a08a68", 1.5);
  const sun = new THREE.DirectionalLight("#ffffff", 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.004;
  sun.shadow.normalBias = 0.04;
  scene.add(fill, sun, sun.target);

  const land = new THREE.Mesh(buildLand(stops.length), card);
  land.receiveShadow = true;
  scene.add(land);
  await breathe();
  scene.add(new THREE.Mesh(buildWater(stops.length), card));
  await breathe();
  addPlants(scene, card);
  await breathe();
  const animals = addAnimals(scene, hide);
  await breathe();
  addVolcanoes(scene, card, glow);
  const clouds = addClouds(scene);
  const asteroid = addAsteroid(scene, glow);
  const birds = addBirds(scene);
  await renderer.compileAsync(scene, camera);

  let aspect = 1;
  const focus = new THREE.Vector3();

  function frameFor(index: number) {
    const [width, height] = biomes[stops[index].id].frame;
    const half = Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(height / 2 / half, width / 2 / (half * aspect));
    return { distance, look: Math.min(height, (width / aspect) * 1.1) * 0.42 };
  }

  return {
    draw(progress, seconds) {
      time.value = seconds;
      const x = progress * SPACING;
      const biome = biomeAt(progress);
      const { from, to, t } = between(progress);
      const [a, b] = [frameFor(from), frameFor(to)];
      const distance = a.distance + (b.distance - a.distance) * t;
      const look = a.look + (b.look - a.look) * t;

      camera.position.set(x, look + distance * 0.085, distance);
      focus.set(x, look, 0);
      camera.lookAt(focus);

      fog.color.set(biome.sky[1]);
      fog.near = distance + 12;
      fog.far = distance + biome.haze;
      sun.color.set(biome.sun);
      sun.intensity = biome.light[0];
      fill.intensity = biome.light[1];
      fill.color.set(biome.sky[0]).lerp(white, 0.6);
      fill.groundColor.set(biome.ground[0]);
      sun.position.set(x - 14, 26, 18);
      sun.target.position.set(x, 0, 0);
      const reach = Math.min(distance * 0.75, 26);
      const shadow = sun.shadow.camera;
      if (Math.abs(shadow.right - reach) > 0.01) {
        Object.assign(shadow, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 80 });
        shadow.updateProjectionMatrix();
      }

      animals(progress);
      clouds(x, seconds, biome.sky[1]);
      asteroid(progress);
      birds(progress, seconds);
      renderer.render(scene, camera);
    },
    resize(width, height) {
      aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(width, height, false);
    },
    dispose() {
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      for (const material of [card, hide, glow]) material.dispose();
      renderer.dispose();
    },
  };
}

const white = new THREE.Color("#ffffff");

/** Bends necks and tails gently from side to side while the feet stay put. */
function swaying(time: { value: number }) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader = `uniform float time;\n${shader.vertexShader}`.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      transformed.z += sin(time * 1.1 + position.x * 0.4) * 0.014 * pow(abs(position.x), 1.6) * smoothstep(0.6, 2.6, position.y);
      transformed.y += sin(time * 1.7) * 0.018 * smoothstep(1.2, 2.6, position.y);`,
    );
  };
  return material;
}

function addAnimals(scene: THREE.Scene, material: THREE.Material) {
  const models = new Map<string, THREE.BufferGeometry>();
  const herds = stops.map((stop, i) => {
    const herd = new THREE.Group();
    scene.add(herd);
    for (const [slug, meters, x, z, turn] of casts[stop.id] ?? []) {
      if (!models.has(slug)) models.set(slug, buildCreature(species[slug]));
      const animal = new THREE.Mesh(models.get(slug), material);
      const at = i * SPACING + x;
      animal.position.set(at, Math.max(heightAt(at, z), -0.5), z);
      animal.rotation.y = turn;
      animal.scale.setScalar(displayLength(meters) / 10);
      animal.castShadow = animal.receiveShadow = true;
      herd.add(animal);
    }
    return herd;
  });
  return (progress: number) => herds.forEach((herd, i) => (herd.visible = onStage(i, progress)));
}

const LOW: Plant[] = ["fern", "flowers", "rock"];

function addPlants(scene: THREE.Scene, material: THREE.Material) {
  const models = new Map<Plant, THREE.BufferGeometry>();
  const turn = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  let seed = 0;
  const next = () => noise(++seed * 1.37);

  stops.forEach((stop, i) => {
    const place = biomes[stop.id];
    const [width] = place.frame;
    for (const [kind, count] of Object.entries(place.plants) as [Plant, number][]) {
      const spots: THREE.Matrix4[] = [];
      const low = LOW.includes(kind);
      for (let n = 0; n < count; n++) {
        const x = (next() - 0.5) * SPACING * 1.15;
        const depth = low ? next() ** 1.7 * 34 - 5 : 5 + next() ** 1.3 * 42;
        // Keep the animals clear, and small plants only in front of them.
        const clear = Math.abs(x) < width * 0.48 && depth < (low ? 4 : 13) && depth > -width * 0.2;
        const [wx, z] = [i * SPACING + x, -depth];
        const y = heightAt(wx, z);
        const hides = !low && (casts[stop.id] ?? []).some(([, , ax, az]) => Math.abs(x - ax) < 5.5 && depth < -az + 4);
        if (clear || hides || y < -0.35) continue;
        const size = (0.65 + next() * 0.7) * (low && width < 10 ? 0.7 : 1);
        turn.setFromAxisAngle(up, next() * Math.PI * 2);
        spots.push(new THREE.Matrix4().compose(new THREE.Vector3(wx, y - 0.04, z), turn, new THREE.Vector3(size, size * (0.85 + next() * 0.3), size)));
      }
      if (!models.has(kind)) models.set(kind, buildPlant(kind));
      // One batch per stop, so the ones out of view are skipped.
      const plants = new THREE.InstancedMesh(models.get(kind), material, spots.length);
      spots.forEach((matrix, n) => plants.setMatrixAt(n, matrix));
      plants.castShadow = plants.receiveShadow = true;
      scene.add(plants);
    }
  });
}

function addVolcanoes(scene: THREE.Scene, card: THREE.Material, glow: THREE.Material) {
  const rock = new THREE.Color("#3b2c2c");
  const lava = new THREE.Color("#ff7a2e");
  const hot = new THREE.Color("#ffc65c");
  const ash = new THREE.Color("#54404a");
  const mountains = new Facets();
  const fires = new Facets();
  const cones: [x: number, z: number, radius: number, height: number][] = [[-13, -44, 16, 16], [7, -62, 21, 22], [20, -46, 10, 9]];
  for (const [dx, z, radius, height] of cones) {
    const x = ERUPTIONS * SPACING + dx;
    mountains.tube(
      [1, 0.62, 0.34, 0.17].map((share, i) => ({ at: [x, -1 + (height * i) / 3, z], ry: radius * share, rz: radius * share })),
      11,
      () => rock,
      0.2,
    );
    fires.tube([{ at: [x, height - 1.6, z], ry: radius * 0.16, rz: radius * 0.16 }, { at: [x, height + 0.1, z], ry: radius * 0.12, rz: radius * 0.12 }], 9, () => hot);
    // Lava runs down the side that faces the visitor.
    for (const lean of [-0.5, 0.15, 0.6]) {
      const path = [0.18, 0.36, 0.64, 1.02].map((share, i) => ({ at: [x + Math.sin(lean + i * 0.12) * radius * share, height - 0.9 - (height * i) / 3.05, z + Math.cos(lean + i * 0.12) * radius * share + 0.3] as [number, number, number], ry: 0.16 + i * 0.2, rz: 0.5 + i * 0.34 }));
      fires.tube(path, 4, (t) => (t < 0.4 ? hot : lava));
    }
    for (let i = 0; i < 9; i++) {
      const size = 2.4 + i * 1.15;
      const at: [number, number, number] = [x + i * 1.5 + (noise(i + dx) - 0.5) * 3, height + 1.5 + i * 2.5, z - i * 0.6];
      mountains.tube(
        [0.2, 0.9, 1, 0.3].map((share, k) => ({ at: [at[0], at[1] + (k / 3 - 0.5) * size * 1.3, at[2]], ry: share * size, rz: share * size })),
        7,
        () => ash,
        0.2,
      );
    }
  }
  // Cracks of lava across the plain.
  for (let i = 0; i < 7; i++) {
    const x = ERUPTIONS * SPACING - 18 + i * 6 + noise(i) * 3;
    const z = -6 - noise(i + 5) * 20;
    const path = Array.from({ length: 5 }, (_, k) => {
      const [px, pz] = [x + k * 2.4, z + (noise(i * 9 + k) - 0.5) * 3.4];
      return { at: [px, heightAt(px, pz) + 0.02, pz] as [number, number, number], ry: 0.07, rz: 0.16 + noise(k + i) * 0.4 };
    });
    fires.tube(path, 4, (t) => (t > 0.3 && t < 0.7 ? hot : lava));
  }
  scene.add(new THREE.Mesh(mountains.build(), card), new THREE.Mesh(fires.build(), glow));
}

function addClouds(scene: THREE.Scene) {
  const mesh = new Facets();
  const paint = white.clone();
  for (const [x, size] of [[-2.2, 1.5], [0, 2.3], [2.3, 1.7]] as const)
    mesh.tube(
      [0.2, 0.9, 1, 0.25].map((share, k) => ({ at: [x, (k / 3 - 0.35) * size, 0], ry: share * size, rz: share * size })),
      7,
      () => paint,
      0.03,
    );
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
  const clouds = new THREE.InstancedMesh(mesh.build(), material, 9);
  clouds.frustumCulled = false;
  scene.add(clouds);
  const matrix = new THREE.Matrix4();
  return (x: number, seconds: number, haze: string) => {
    material.color.set(haze).lerp(white, 0.35);
    for (let i = 0; i < 9; i++) {
      const span = 190;
      const drift = (noise(i + 3) * span + i * 21 - x * 0.55 + seconds * 0.35) % span;
      const size = 1.2 + noise(i + 11) * 1.6;
      matrix.makeScale(size * 1.7, size * 0.62, size).setPosition(x - span / 2 + ((drift + span) % span), 27 + noise(i + 7) * 22, -112 - i * 3);
      clouds.setMatrixAt(i, matrix);
    }
    clouds.instanceMatrix.needsUpdate = true;
  };
}

function addAsteroid(scene: THREE.Scene, glow: THREE.Material) {
  const mesh = new Facets();
  const [core, flame, tail] = ["#fff2c4", "#ffb04a", "#e8532a"].map((hex) => new THREE.Color(hex));
  mesh.tube([0.2, 0.9, 1, 0.3].map((share, i) => ({ at: [(i / 3 - 0.5) * 3, 0, 0], ry: share * 1.7, rz: share * 1.7 })), 8, () => core);
  mesh.tube([{ at: [-0.4, 0, 0], ry: 2.2, rz: 2.2 }, { at: [-7, 0, 0], ry: 1.4, rz: 1.4 }, { at: [-17, 0, 0], ry: 0.05, rz: 0.05 }], 8, (t) => (t < 0.5 ? flame : tail));
  const asteroid = new THREE.Mesh(mesh.build(), glow);
  asteroid.rotation.z = -0.62;
  scene.add(asteroid);
  return (progress: number) => {
    // Falls towards the horizon over the last stretch of the walk.
    const t = Math.min(Math.max((progress - (IMPACT - 0.65)) / 0.65, 0), 1);
    asteroid.visible = t > 0;
    asteroid.position.set(IMPACT * SPACING - 46 + t * 54, 62 - t * 38.5, -96);
  };
}

/** The dinosaurs that got away. */
function addBirds(scene: THREE.Scene) {
  const paint = new THREE.Color("#120d12");
  const flock = Array.from({ length: 6 }, (_, i) => {
    const bird = new THREE.Group();
    for (const side of [-1, 1]) {
      const mesh = new Facets();
      mesh.tri([0.22, 0, 0], [-0.22, 0, 0], [-0.12, 0.05, side * 1.05], paint);
      const wing = new THREE.Mesh(mesh.build(), new THREE.MeshBasicMaterial({ color: paint, side: THREE.DoubleSide }));
      wing.userData.side = side;
      bird.add(wing);
    }
    bird.userData.seed = i;
    scene.add(bird);
    return bird;
  });
  return (progress: number, seconds: number) => {
    for (const bird of flock) {
      const i: number = bird.userData.seed;
      bird.visible = progress > IMPACT - 0.6;
      bird.position.set(IMPACT * SPACING - 7 + i * 1.7 + (progress - IMPACT) * 16, 8.2 + noise(i + 2) * 3 + Math.sin(seconds * 0.8 + i) * 0.25, -8 - noise(i) * 6);
      bird.rotation.y = -0.9;
      for (const wing of bird.children) wing.rotation.x = -wing.userData.side * (0.3 + Math.sin(seconds * 7 + i * 1.9) * 0.5);
    }
  };
}
