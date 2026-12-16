import * as THREE from "three";
import type { Actor } from "./cast";
import type { Joints } from "./creature";
import { noise } from "./mesh";

/**
 * Moves an animal in the vertex shader. Each facet knows which hip it swings from
 * and how much of the neck it follows, so no skeleton is needed.
 */
const declarations = `
attribute vec4 limb;
attribute vec2 neck;
uniform float step, gait, dip, glance, sway, young;
uniform vec2 shoulder, skull;
vec2 turnAbout(vec2 point, vec2 joint, float angle) {
  vec2 d = point - joint;
  float c = cos(angle), s = sin(angle);
  return joint + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
}
`;

const movement = `#include <begin_vertex>
float beat = step;
#ifdef USE_INSTANCING
beat += float(gl_InstanceID) * 1.7; // A herd doesn't march in step.
#endif
if (limb.w > 0.0) {
  float low = smoothstep(0.0, 0.9, (limb.y - transformed.y) / limb.y);
  transformed.xy = turnAbout(transformed.xy, limb.xy, gait * limb.w * (0.46 * sin(limb.z + beat) - neck.y));
  transformed.y += gait * limb.w * low * max(cos(limb.z + beat), 0.0) * 0.16 * limb.y;
} else {
  if (neck.x > 0.99) transformed = vec3(skull + (transformed.xy - skull) * young, transformed.z * young);
  transformed.xy = turnAbout(transformed.xy, shoulder, dip * neck.x);
  transformed.z += glance * neck.x * neck.x;
  float tail = max(-position.x, 0.0);
  transformed.z += sin(sway - tail * 0.5) * 0.02 * pow(tail, 1.7);
  transformed.y += gait * abs(sin(beat)) * 0.07;
}`;

type Uniforms = Record<"step" | "gait" | "dip" | "glance" | "sway" | "young", { value: number }> & Record<"shoulder" | "skull", { value: THREE.Vector2 }>;

function rigged<T extends THREE.Material>(material: T, uniforms: Uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = declarations + shader.vertexShader.replace("#include <begin_vertex>", movement);
  };
  // All animals share one compiled program and differ only in their numbers.
  material.customProgramCacheKey = () => "animal";
  return material;
}

export function createRig(model: THREE.BufferGeometry, { does, grown = 1 }: Actor, seed: number) {
  const joints = model.userData as Joints;
  const uniforms: Uniforms = {
    step: { value: 0 },
    gait: { value: does === "roam" ? 1 : 0 },
    dip: { value: 0 },
    glance: { value: 0 },
    sway: { value: 0 },
    // The young have big heads for their bodies.
    young: { value: grown < 0.7 ? 1.32 : 1 },
    shoulder: { value: new THREE.Vector2(...joints.shoulder) },
    skull: { value: new THREE.Vector2(...joints.skull) },
  };
  // No two coats match.
  const coat = new THREE.Color().setHSL(0.09, 0.25 * noise(seed), 0.86 + noise(seed + 40) * 0.12);
  const material = rigged(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: coat }), uniforms);
  const shadow = rigged(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), uniforms);
  const offset = noise(seed + 9) * 20;

  return {
    material,
    shadow,
    /** Poses the animal and returns how far its body sinks, in its own units. */
    move(seconds: number, cadence: number) {
      const time = seconds + offset;
      uniforms.step.value = time * cadence;
      uniforms.sway.value = time * (cadence ? cadence * 0.5 : 1.1);
      uniforms.glance.value = Math.sin(time * 0.37) * Math.sin(time * 0.83) * (does === "roam" ? 0.25 : 1);
      if (does === "graze") {
        // Head down to feed, with a look round now and then.
        const feeding = THREE.MathUtils.smoothstep(Math.sin(time * 0.42 + 1), -0.75, -0.2);
        uniforms.dip.value = joints.reach * feeding + Math.sin(time * 4.5) * 0.03 * feeding;
      } else uniforms.dip.value = Math.sin(time * 0.6) * 0.05 - (does === "brood" ? 0.12 : 0);
      return does === "brood" ? joints.hip * 0.5 : 0;
    },
    dispose() {
      material.dispose();
      shadow.dispose();
    },
  };
}
