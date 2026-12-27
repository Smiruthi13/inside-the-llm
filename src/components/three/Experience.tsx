"use client";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState, type ComponentType, type RefObject } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";
import { useLab, type Quality } from "@/lib/store";
import { CameraRig } from "./CameraRig";
import { Dust } from "./Dust";
import { AttentionExhibit } from "./exhibits/AttentionExhibit";
import { EmbeddingsExhibit } from "./exhibits/EmbeddingsExhibit";
import { GenerationExhibit } from "./exhibits/GenerationExhibit";
import { IntroductionExhibit } from "./exhibits/IntroductionExhibit";
import { LimitationsExhibit } from "./exhibits/LimitationsExhibit";
import { TokenizationExhibit } from "./exhibits/TokenizationExhibit";
import { TransformerExhibit } from "./exhibits/TransformerExhibit";
import { COLORS, SPACING } from "./shared";

export type ExhibitProps = { quality: Quality };

const EXHIBITS: ComponentType<ExhibitProps>[] = [
  IntroductionExhibit, TokenizationExhibit, EmbeddingsExhibit, AttentionExhibit,
  TransformerExhibit, GenerationExhibit, LimitationsExhibit,
];

/** Mounts only the exhibits near the camera. The rest cost nothing. */
function Exhibits({ quality }: ExhibitProps) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const [near, setNear] = useState(() => [0]);
  const shown = useRef("0");
  const announced = useRef(false);
  useFrame(() => {
    const now = EXHIBITS.map((_, i) => i).filter((i) => Math.abs(stage.travel - i) < 0.99);
    if (now.join() !== shown.current) {
      shown.current = now.join();
      setNear(now);
    }
    // An exhibit this far away is lost in the fog, but its labels would still draw over the current one.
    groups.current.forEach((g, i) => { if (g) g.visible = Math.abs(stage.travel - i) < 0.64; });
    if (!announced.current) {
      announced.current = true;
      useLab.getState().set({ sceneReady: true });
    }
  });
  return near.map((i) => {
    const Exhibit = EXHIBITS[i];
    return (
      <group key={i} ref={(g) => { groups.current[i] = g; }} position={[0, 0, -i * SPACING]}>
        <Exhibit quality={quality} />
      </group>
    );
  });
}

export default function Experience({ eventSource }: { eventSource: RefObject<HTMLElement | null> }) {
  const [quality] = useState<Quality>(() =>
    window.innerWidth < 900 || (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high",
  );
  const [dpr, setDpr] = useState(() => Math.min(Math.max(window.devicePixelRatio, 1), 1.5));

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 40, near: 0.5, far: 120, position: [0, 0, 20] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.domElement.addEventListener("webglcontextlost", () => useLab.getState().set({ webgl: false }));
      }}
    >
      <color attach="background" args={[COLORS.ink]} />
      <fog attach="fog" args={[COLORS.ink, 16, 46]} />
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        flipflops={3}
      />
      <CameraRig />
      <ambientLight intensity={0.5} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.2} color="#fff6e6" position={[0, 5, 4]} scale={[10, 3, 1]} />
        <Lightformer intensity={2.6} color="#ffffff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={2.6} color="#ffe9c9" position={[6, -1, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
      </Environment>
      <Dust count={quality === "high" ? 900 : 400} />
      <Exhibits quality={quality} />
    </Canvas>
  );
}
