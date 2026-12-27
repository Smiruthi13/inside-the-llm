"use client";
import { useEffect, useMemo, type Ref } from "react";
import * as THREE from "three";

type Drawn = { texture: THREE.CanvasTexture; aspect: number };

let family = "";
function fontFamily() {
  if (!family) family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona").trim() || "sans-serif";
  return family;
}

/** Draws text to a canvas texture. Works for any script or emoji, with no font files to fetch. */
function drawText(text: string, weight: number): Drawn {
  const size = 80;
  const pad = 14;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = `${weight} ${size}px ${fontFamily()}, sans-serif`;
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(text).width) + pad * 2;
  canvas.height = Math.ceil(size * 1.35);
  ctx.font = font;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, pad, canvas.height / 2 + 3);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: canvas.width / canvas.height };
}

const cache = new Map<string, number>();
/** Width of a label of the given height, in world units. */
export function labelWidth(text: string, height: number, weight = 600) {
  const key = `${weight}${text}`;
  let aspect = cache.get(key);
  if (aspect === undefined) {
    const drawn = drawText(text, weight);
    aspect = drawn.aspect;
    drawn.texture.dispose();
    if (cache.size > 400) cache.clear();
    cache.set(key, aspect);
  }
  return aspect * height;
}

const plane = new THREE.PlaneGeometry(1, 1);

type Props = {
  text: string;
  height?: number;
  weight?: number;
  color?: string;
  opacity?: number;
  onTop?: boolean;
  materialRef?: Ref<THREE.MeshBasicMaterial>;
  meshRef?: Ref<THREE.Mesh>;
  position?: [number, number, number];
  rotation?: [number, number, number];
};

export function Label({
  text, height = 0.4, weight = 600, color = "#ffffff", opacity = 1, onTop = false, materialRef, meshRef, position, rotation,
}: Props) {
  const { texture, aspect } = useMemo(() => drawText(text, weight), [text, weight]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh
      ref={meshRef} geometry={plane} scale={[height * aspect, height, 1]} position={position} rotation={rotation}
      renderOrder={onTop ? 10 : 2} raycast={() => null}
    >
      <meshBasicMaterial
        ref={materialRef} map={texture} color={color} transparent opacity={opacity}
        depthWrite={false} depthTest={!onTop} toneMapped={false}
      />
    </mesh>
  );
}
