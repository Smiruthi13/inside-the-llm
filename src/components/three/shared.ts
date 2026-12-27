import * as THREE from "three";
import { stage } from "@/lib/stage";

export const COLORS = {
  ink: "#0e0e0d",
  /** Reserved for the token being worked on, in every chapter. */
  amber: "#f2b33d",
  text: "#eeebe4",
  paper: "#e6e0d2",
  dim: "#a9a59c",
  chip: "#262522",
  /** The Transformer's parts, named by colour in the chapter text. */
  blue: "#5b8bd6",
  violet: "#a189d8",
  pink: "#e39abb",
};

/** Distance between chapter exhibits along the camera's path. */
export const SPACING = 50;

export const fogUniforms = { uFogNear: { value: 16 }, uFogFar: { value: 46 } };

let dot: THREE.CanvasTexture | undefined;
/** A plain round dot, shared by every particle in the site. */
export function dotTexture() {
  if (dot) return dot;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.72, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  dot = new THREE.CanvasTexture(canvas);
  return dot;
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

/** A rectangle with rounded corners, centred on the origin. */
export function roundedShape(w: number, h: number, r: number) {
  const [x, y] = [w / 2, h / 2];
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
