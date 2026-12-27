import * as THREE from "three";
import { stage } from "@/lib/stage";

export const COLORS = {
  ink: "#050816",
  cyan: "#4fe3ff",
  blue: "#3d6bff",
  violet: "#9b6bff",
  text: "#e8ecff",
  dim: "#6f7db8",
};

/** Distance between chapter exhibits along the camera's path. */
export const SPACING = 50;

export const fogUniforms = { uFogNear: { value: 16 }, uFogFar: { value: 46 } };

let glow: THREE.CanvasTexture | undefined;
/** Soft radial falloff, shared by every glow and particle in the site. */
export function glowTexture() {
  if (glow) return glow;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,255,255,.55)");
  g.addColorStop(0.45, "rgba(255,255,255,.14)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glow = new THREE.CanvasTexture(canvas);
  return glow;
}

/** Story position in beats: 0 to 4. */
export const beat = (chapter: number) => stage.story[chapter] * 4;

/** Repeatable pseudo-random numbers, so exhibits look the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** True when a pointer event landed on page content, not on the exhibit behind it. */
export const overPage = (e: { nativeEvent: Event }) =>
  !!(e.nativeEvent.target as Element | null)?.closest?.("[data-ui]");
