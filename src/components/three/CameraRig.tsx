"use client";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp01, mix, ramp, stage } from "@/lib/stage";
import { beat, fogUniforms, SPACING } from "./shared";

type View = { yaw: number; pitch: number; zoom: number };

/** Half-width and half-height that must stay in frame for each exhibit. */
const EXTENT: [number, number][] = [[5.2, 5], [5.4, 3.6], [6, 5.6], [5.2, 4], [4.4, 5.4], [4.6, 3.9], [5.4, 4.8]];

const VIEWS: ((b: number) => View)[] = [
  (b) => ({ yaw: ramp(b, 1, 4) * 0.5, pitch: ramp(b, 1, 3) * 0.12, zoom: 1.02 - ramp(b, 0.6, 1.6) * 0.1 + ramp(b, 2, 3) * 0.16 }),
  (b) => ({ yaw: mix(-0.35, 0.12, ramp(b, 0, 2)), pitch: mix(0.25, 0.05, ramp(b, 0, 2)), zoom: mix(0.92, 1, ramp(b, 0, 1)) }),
  (b) => ({ yaw: ramp(b, 2, 4) * 0.55, pitch: ramp(b, 2, 3.5) * 0.22, zoom: mix(0.95, 1.08, ramp(b, 2, 3)) }),
  (b) => ({ yaw: mix(-0.3, 0.1, ramp(b, 0, 3)), pitch: mix(0.32, 0.12, ramp(b, 0, 3)), zoom: 1 }),
  (b) => ({ yaw: mix(0.7, 0.42, ramp(b, 0, 3)), pitch: mix(0.12, 0.3, ramp(b, 0, 2)), zoom: 1 - ramp(b, 0.8, 1.4) * 0.06 + ramp(b, 2.8, 3.6) * 0.06 }),
  (b) => ({ yaw: mix(-0.4, -0.12, ramp(b, 0, 2)), pitch: 0.14, zoom: 1 }),
  (b) => ({ yaw: b * 0.12, pitch: 0.05, zoom: mix(0.9, 1.1, ramp(b, 0, 2)) }),
];

const at = new THREE.Vector3();
const look = new THREE.Vector3();
const atNext = new THREE.Vector3();

function place(i: number, distance: number, out: THREE.Vector3) {
  const v = VIEWS[i](beat(i));
  const d = distance * v.zoom;
  const pitch = v.pitch + stage.drag.y + stage.pointer.y * 0.04;
  const yaw = v.yaw + stage.drag.x + stage.pointer.x * 0.06;
  return out.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d - i * SPACING);
}

/** Eases scroll state, flies the camera between exhibits, and keeps each one clear of the text. */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  useFrame(({ scene }, dt) => {
    const step = Math.min(dt, 0.05);
    const ease = stage.snap || stage.reduced ? 1 : 1 - Math.exp(-step * 7);
    for (let i = 0; i < stage.story.length; i++) stage.story[i] = mix(stage.story[i], stage.target[i], ease);
    const goal = stage.arrive.reduce((a, b) => a + b, -1);
    stage.travel = mix(stage.travel, stage.reduced ? Math.round(goal) : goal, ease);
    stage.snap = false;
    const settle = Math.exp(-step * 0.7);
    stage.drag.x *= settle;
    stage.drag.y *= settle;

    const wide = size.width >= 900;
    const [freeW, freeH] = wide ? [0.47, 0.84] : [0.92, 0.44];
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = size.width / size.height;
    const fit = (i: number) => Math.max(EXTENT[i][0] / (tan * aspect * freeW), EXTENT[i][1] / (tan * freeH));

    const i = Math.min(Math.floor(stage.travel), VIEWS.length - 2);
    const t = clamp01(stage.travel - i);
    const s = t * t * (3 - 2 * t);
    const distance = mix(fit(i), fit(i + 1), s);
    place(i, fit(i), at).lerp(place(i + 1, fit(i + 1), atNext), s);
    look.set(0, 0, -(i + s) * SPACING);
    camera.position.copy(at);
    camera.lookAt(look);

    camera.setViewOffset(
      size.width, size.height,
      wide ? -size.width * 0.205 : 0, wide ? 0 : size.height * 0.215,
      size.width, size.height,
    );

    const near = distance + 3;
    const far = distance + 32;
    fogUniforms.uFogNear.value = near;
    fogUniforms.uFogFar.value = far;
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = near;
      scene.fog.far = far;
    }
  }, -1);

  return null;
}
