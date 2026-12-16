import * as THREE from "three";
import { stops } from "@/data/stops";
import { between, biomeAt, biomes, type Plant } from "./biomes";
import { smooth } from "@/lib/smooth";
import { airAt, flakeAt } from "./air";
import { casts, herds, nests, onStage, placeAt, type Actor } from "./cast";
import { buildCreature } from "./creature";
import { CURTAIN, impactAt, LAST_DAY } from "./impact";
import { buildLand, buildWater, heightAt, SPACING } from "./land";
import { Facets, noise } from "./mesh";
import { buildPlant } from "./plants";
import { createRig } from "./rig";
import { species } from "./species";

export type World = {
  /** Draws the walk at a point measured in stops. `seconds` drives breathing and drifting. */
  draw: (progress: number, seconds: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const FOV = 30;
const indexOf = (id: string) => stops.findIndex((stop) => stop.id === id);
const [ERUPTIONS, BIRDS] = ["eruptions", "birds"].map(indexOf);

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

  const card = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  /** The land and its plants, which the impact burns. */
  const living = card.clone();
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });

  const fill = new THREE.HemisphereLight("#ffffff", "#a08a68", 1.5);
  const sun = new THREE.DirectionalLight("#ffffff", 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.004;
  sun.shadow.normalBias = 0.04;
  scene.add(fill, sun, sun.target);

  const land = new THREE.Mesh(buildLand(stops.length), living);
  land.receiveShadow = true;
  scene.add(land);
  await breathe();
  const water = addWater(scene);
  await breathe();
  addPlants(scene, living);
  await breathe();
  const animals = addAnimals(scene);
  addNests(scene, card);
  const fish = addFish(scene, card);
  await breathe();
  addVolcanoes(scene, card, glow);
  const clouds = addClouds(scene);
  const impact = addImpact(scene, glow);
  const air = addAir(scene);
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
      const { glow: blaze, dust, scorch } = impactAt(progress);
      // The dust closes in until even the nearest animal is lost in it.
      fog.near = THREE.MathUtils.lerp(distance + 12, distance * 0.3, dust);
      fog.far = THREE.MathUtils.lerp(distance + biome.haze, distance * 0.85, dust);
      living.color.copy(white).lerp(burnt, scorch);
      sun.color.set(biome.sun);
      sun.intensity = biome.light[0];
      fill.intensity = biome.light[1];
      fill.color.set(biome.sky[0]).lerp(white, 0.6);
      fill.groundColor.set(biome.ground[0]);
      // While it burns, the fireball is the brightest light and throws shadows this way.
      sun.position.set(x - 14, 26, 18).lerp(blast.set(x + 18, 14, -30), blaze);
      sun.target.position.set(x, 0, 0);
      const reach = Math.min(distance * 0.75, 26);
      const shadow = sun.shadow.camera;
      if (Math.abs(shadow.right - reach) > 0.01) {
        Object.assign(shadow, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 80 });
        shadow.updateProjectionMatrix();
      }

      animals.draw(progress, seconds);
      fish(seconds);
      clouds(x, seconds, biome.sky[1]);
      impact(progress);
      water.flow(seconds);
      air(progress, seconds, x, look, distance, aspect);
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
      for (const material of [card, living, glow, water]) material.dispose();
      animals.dispose();
      renderer.dispose();
    },
  };
}

const white = new THREE.Color("#ffffff");
const burnt = new THREE.Color("#5b4a42");
const blast = new THREE.Vector3();

function addAnimals(scene: THREE.Scene) {
  const models = new Map<string, THREE.BufferGeometry>();
  const all = stops.map((stop, i) => {
    const group = new THREE.Group();
    scene.add(group);
    const members = (casts[stop.id] ?? []).map((actor, n) => {
      if (!models.has(actor.slug)) models.set(actor.slug, buildCreature(species[actor.slug]));
      const model = models.get(actor.slug)!;
      const rig = createRig(model, actor, i * 17 + n);
      const mesh = new THREE.Mesh(model, rig.material);
      mesh.customDepthMaterial = rig.shadow;
      mesh.castShadow = mesh.receiveShadow = true;
      // Necks and legs reach past the resting shape.
      mesh.frustumCulled = false;
      group.add(mesh);
      return { actor, mesh, rig };
    });
    const far = herds[stop.id];
    const herd = far && addHerd(group, buildCreature(species[far[0].slug], true), far, i);
    return { group, members, herd };
  });
  return {
    draw(progress: number, seconds: number) {
      all.forEach(({ group, members, herd }, i) => {
        group.visible = onStage(i, progress);
        if (!group.visible) return;
        for (const { actor, mesh, rig } of members) {
          const place = placeAt(actor, seconds);
          const x = i * SPACING + place.x;
          mesh.position.set(x, Math.max(heightAt(x, place.z), -0.75) - rig.move(seconds, place.cadence) * place.scale, place.z);
          mesh.rotation.y = place.turn;
          mesh.scale.setScalar(place.scale);
        }
        herd?.draw(seconds);
      });
    },
    dispose() {
      for (const { members, herd } of all) {
        for (const { rig } of members) rig.dispose();
        herd?.dispose();
      }
    },
  };
}

/** Many of one animal in a single draw call. Too far back to need shadows. */
function addHerd(group: THREE.Group, model: THREE.BufferGeometry, actors: Actor[], stop: number) {
  const rig = createRig(model, actors[0], stop * 17 + 11);
  const mesh = new THREE.InstancedMesh(model, rig.material, actors.length);
  mesh.frustumCulled = false;
  group.add(mesh);
  const pose = new THREE.Object3D();
  return {
    draw(seconds: number) {
      const sink = rig.move(seconds, placeAt(actors[0], seconds).cadence);
      actors.forEach((actor, n) => {
        const place = placeAt(actor, seconds);
        const x = stop * SPACING + place.x;
        pose.position.set(x, Math.max(heightAt(x, place.z), -0.75) - sink, place.z);
        pose.rotation.y = place.turn;
        pose.scale.setScalar(place.scale);
        pose.updateMatrix();
        mesh.setMatrixAt(n, pose.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose: rig.dispose,
  };
}

function addNests(scene: THREE.Scene, material: THREE.Material) {
  const mesh = new Facets();
  const [earth, shell] = [new THREE.Color("#8d6a45"), new THREE.Color("#efe6cf")];
  stops.forEach((stop, i) => {
    for (const [dx, z, size] of nests[stop.id] ?? []) {
      const x = i * SPACING + dx;
      const y = heightAt(x, z);
      const ring = Array.from({ length: 13 }, (_, k) => {
        const angle = (k / 12) * Math.PI * 2;
        return { at: [x + Math.cos(angle) * size, y + 0.1 * size, z + Math.sin(angle) * size] as [number, number, number], ry: 0.26 * size, rz: 0.26 * size };
      });
      mesh.tube(ring, 5, () => earth, 0.2);
      for (let k = 0; k < 7; k++) {
        const [angle, away] = [k * 2.4, k ? 0.5 * size : 0];
        const at = (up: number): [number, number, number] => [x + Math.cos(angle) * away + up * 0.12 * size, y + (0.12 + up) * size, z + Math.sin(angle) * away];
        mesh.tube([0.35, 0.95, 1, 0.35].map((share, n) => ({ at: at(n * 0.15), ry: share * 0.19 * size, rz: share * 0.19 * size })), 7, () => shell, 0.04);
      }
    }
  });
  const eggs = new THREE.Mesh(mesh.build(), material);
  eggs.castShadow = eggs.receiveShadow = true;
  scene.add(eggs);
}

/** What Spinosaurus is watching for. */
function addFish(scene: THREE.Scene, material: THREE.Material) {
  const mesh = new Facets();
  const [scales, fin] = [new THREE.Color("#9fb3b5"), new THREE.Color("#6f8688")];
  mesh.tube([[-0.9, 0.06], [-0.5, 0.16], [0.1, 0.27], [0.6, 0.2], [0.95, 0.03]].map(([x, r]) => ({ at: [x, 0, 0], ry: r, rz: r * 0.6 })), 6, () => scales);
  mesh.tri([-0.85, 0, 0], [-1.35, 0.36, 0], [-1.3, -0.34, 0], fin);
  mesh.tri([0.2, 0.24, 0], [-0.25, 0.55, 0], [-0.3, 0.18, 0], fin);
  const river = indexOf("spinosaurus") * SPACING;
  const school = [0, 1, 2].map((i) => {
    const fish = new THREE.Mesh(mesh.build(), material);
    scene.add(fish);
    return { fish, i };
  });
  return (seconds: number) => {
    for (const { fish, i } of school) {
      // Each leaps once every few seconds, in turn.
      const t = ((seconds + 1.1 + i * 2.3) % 7) / 1.3;
      fish.visible = t < 1;
      fish.position.set(river + 3.5 + i * 2.4 + t * 2.6, -0.8 + Math.sin(Math.PI * t) * 2.3, -14.5 - i);
      fish.rotation.z = Math.cos(Math.PI * t) * 0.95;
    }
  };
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
    // Everywhere an animal stands or walks, so no tree grows in its way.
    const trodden = [...(casts[stop.id] ?? []), ...(herds[stop.id] ?? [])].flatMap((actor) => (actor.loop ? Array.from({ length: 40 }, (_, n) => placeAt(actor, (n / 40) * 60)) : [{ x: actor.at[0], z: actor.at[1] }]));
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
        const hides = trodden.some((spot) => Math.hypot(spot.x - x, spot.z + depth) < (low ? 1 : 3)) || (!low && depth < 15 && trodden.some((spot) => spot.z < -depth && Math.abs(spot.x - x) < 1.2));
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

/** The asteroid, the fireball it makes and the burning rock thrown out of it. */
function addImpact(scene: THREE.Scene, glow: THREE.Material) {
  const [core, flame, tail] = ["#fff2c4", "#ffb04a", "#e8532a"].map((hex) => new THREE.Color(hex));
  const stone = new Facets();
  stone.tube([0.2, 0.9, 1, 0.3].map((share, i) => ({ at: [(i / 3 - 0.5) * 3, 0, 0], ry: share * 1.7, rz: share * 1.7 })), 8, () => core);
  stone.tube([{ at: [-0.4, 0, 0], ry: 2.2, rz: 2.2 }, { at: [-7, 0, 0], ry: 1.4, rz: 1.4 }, { at: [-17, 0, 0], ry: 0.05, rz: 0.05 }], 8, (t) => (t < 0.5 ? flame : tail));
  const asteroid = new THREE.Mesh(stone.build(), glow);
  asteroid.rotation.z = -0.68;

  const [highX, highY] = [LAST_DAY * SPACING - 46, 62];
  const [x, y, z] = [LAST_DAY * SPACING + 24, 5, -96];
  // Shells of fire, the hottest inside.
  const shells = ([["#e8532a", 1, 0.5], ["#ffa03f", 0.74, 0.75], ["#fff0b8", 0.46, 1]] as const).map(([hex, size, strength], i) => {
    const mesh = new Facets();
    const paint = new THREE.Color(hex);
    const dome = Array.from({ length: 7 }, (_, k) => (k / 6) * 1.53);
    mesh.tube(dome.map((angle) => ({ at: [0, Math.sin(angle), 0], ry: Math.cos(angle), rz: Math.cos(angle) })), 16, () => paint, 0.07);
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false });
    const shell = new THREE.Mesh(mesh.build(), material);
    shell.position.set(x, y - 4, z + i);
    return { shell, size, strength, material };
  });

  const streak = new Facets();
  streak.cone([0, 0, 0], [-1, 0, 0], 0.07, 4, flame, 0.15);
  const sparks = new THREE.InstancedMesh(streak.build(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }), 44);
  sparks.frustumCulled = false;
  scene.add(asteroid, ...shells.map(({ shell }) => shell), sparks);
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const ahead = new THREE.Vector3();
  const right = new THREE.Vector3(1, 0, 0);

  return (progress: number) => {
    const { fall, blast, dark } = impactAt(progress);
    asteroid.visible = fall > 0 && fall < 1;
    asteroid.position.set(highX + (x - highX) * fall, highY + (y - highY) * fall, z);

    const burning = blast > 0 && blast < 1;
    // Bursts out, then slows.
    const spread = 1 - (1 - blast) ** 3;
    for (const { shell, size, strength, material } of shells) {
      shell.visible = burning;
      shell.scale.setScalar(Math.max(spread * 34 * size, 0.01));
      material.opacity = strength * (1 - dark);
    }
    sparks.visible = burning;
    if (!burning) return;
    (sparks.material as THREE.Material).opacity = 1 - dark * 0.8;
    for (let i = 0; i < sparks.count; i++) {
      const aim = Math.PI * (0.08 + noise(i + 5) * 0.84);
      const speed = 60 + noise(i + 71) * 70;
      const [vx, vy, vz] = [Math.cos(aim) * speed, Math.sin(aim) * speed, 10 + noise(i + 23) * 80];
      ahead.set(vx, vy - 130 * blast, vz).normalize();
      turn.setFromUnitVectors(right, ahead);
      matrix.compose(new THREE.Vector3(x + vx * blast, y + vy * blast - 65 * blast * blast, z + vz * blast), turn, new THREE.Vector3(6 + speed * 0.07, 4, 4));
      sparks.setMatrixAt(i, matrix);
    }
    sparks.instanceMatrix.needsUpdate = true;
  };
}

/** Leaves, ash or sand in a box around the camera. */
function addAir(scene: THREE.Scene) {
  const mesh = new Facets();
  mesh.quad([-1, 0, 0], [0, 0.18, 0.5], [1, 0, 0], [0, 0.18, -0.5], white.clone());
  // Without haze, so embers and ash still show when the dust has hidden everything else.
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  const flakes = new THREE.InstancedMesh(mesh.build(), material, 150);
  flakes.frustumCulled = false;
  scene.add(flakes);
  const [leaf, ash, sand, ember] = ["#c99a3c", "#a79d98", "#f0cf98", "#ff9a3d"].map((hex) => new THREE.Color(hex));
  const paints = { leaf, ash, sand };
  const sizes = { leaf: [1, 1], ash: [0.6, 0.9], sand: [0.9, 0.3] };
  const matrix = new THREE.Matrix4();
  const spin = new THREE.Euler();
  const turn = new THREE.Quaternion();
  const [at, size] = [new THREE.Vector3(), new THREE.Vector3()];
  return (progress: number, seconds: number, x: number, look: number, distance: number, aspect: number) => {
    const { kind, amount } = airAt(progress);
    flakes.count = Math.round(amount * 150);
    flakes.visible = flakes.count > 0;
    if (!flakes.visible) return;
    // What falls first after the impact is still burning.
    material.color.copy(paints[kind]).lerp(ember, impactAt(progress).ash && 1 - smooth(LAST_DAY + 0.42, CURTAIN + 0.1, progress));
    const high = distance * 0.75;
    const wide = high * Math.max(aspect, 0.8) * 1.2;
    for (let i = 0; i < flakes.count; i++) {
      const flake = flakeAt(kind, i, seconds);
      // Fixed to the land, so they pass by as the visitor walks.
      const across = flake.x - x / wide;
      at.set(x + (across - Math.floor(across) - 0.5) * wide, look + (flake.y - 0.5) * high, (flake.z - 0.35) * distance * 0.7);
      turn.setFromEuler(spin.set(flake.turn, flake.turn * 0.6, kind === "sand" ? 0 : flake.turn * 0.4));
      const scale = distance * 0.0065 * (0.6 + noise(i + 200) * 0.8);
      matrix.compose(at, turn, size.set(scale * sizes[kind][0], scale, scale * sizes[kind][1]));
      flakes.setMatrixAt(i, matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
  };
}

/** Water that rises and falls in slow waves. Flat shading makes each facet glint as it tips. */
function addWater(scene: THREE.Scene) {
  const time = { value: 0 };
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = time;
    shader.vertexShader = `uniform float time;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
transformed.y += 0.11 * sin(position.x * 0.55 + time * 1.1) + 0.11 * sin(position.z * 0.5 + position.x * 0.23 - time * 0.8);`,
    )}`;
  };
  scene.add(new THREE.Mesh(buildWater(stops.length), material));
  return { flow: (seconds: number) => void (time.value = seconds), dispose: () => material.dispose() };
}

/** A flock over the last stop. */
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
      bird.visible = progress > CURTAIN;
      bird.position.set(BIRDS * SPACING - 6 + i * 1.9 + (progress - BIRDS) * 16, 3.6 + noise(i + 2) * 2 + Math.sin(seconds * 0.8 + i) * 0.25, -20 - noise(i) * 6);
      bird.rotation.y = -0.9;
      for (const wing of bird.children) wing.rotation.x = -wing.userData.side * (0.3 + Math.sin(seconds * 7 + i * 1.9) * 0.5);
    }
  };
}
