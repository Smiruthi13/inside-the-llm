"use client";
import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { nearest, POSITIONS, VECTORS, WORDS } from "@/lib/embeddings";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { Label } from "../Label";
import { beat, COLORS, dotTexture, overPage } from "../shared";

const DIMS = 8;
const COLS = 4;
const GROUP_COLORS = ["#b9a0e6", "#6fb7e0", "#e88e7d", "#b5c266", "#4fc4b0"];
const groupOf = (i: number) => [5, 10, 14, 18, 22].findIndex((end) => i < end);

const grid = WORDS.map((_, i): [number, number, number] => {
  const rows = Math.ceil(WORDS.length / COLS);
  return [((i % COLS) - (COLS - 1) / 2) * 2.5, ((rows - 1) / 2 - Math.floor(i / COLS)) * 1.55, 0];
});

export function EmbeddingsExhibit() {
  const word = useLab((s) => s.word);
  const set = useLab((s) => s.set);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const dots = useRef<(THREE.Sprite | null)[]>([]);
  const names = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const bars = useRef<THREE.InstancedMesh>(null);
  const links = useRef<(Line2 | null)[]>([]);
  const frame = useRef<THREE.LineSegments>(null);
  const temp = useMemo(() => new THREE.Object3D(), []);

  const near = useMemo(() => nearest(word), [word]);
  const at = WORDS.indexOf(word);
  // The chosen word sits on the side its links don't leave from.
  const below = near.reduce((sum, n) => sum + POSITIONS[WORDS.indexOf(n.word)][1] - POSITIONS[at][1], 0) > 0;
  const tags = useRef<(THREE.Mesh | null)[]>([]);
  const box = useMemo(() => {
    const cube = new THREE.BoxGeometry(11, 9, 8);
    const edges = new THREE.EdgesGeometry(cube);
    cube.dispose();
    return edges;
  }, []);

  useLayoutEffect(() => {
    const mesh = bars.current;
    if (!mesh) return;
    const c = new THREE.Color();
    WORDS.forEach((w, i) =>
      VECTORS[w].forEach((v, d) => mesh.setColorAt(i * DIMS + d, c.set("#45423b").lerp(new THREE.Color(GROUP_COLORS[groupOf(i)]), 0.15 + v * 0.85))),
    );
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ camera, clock }) => {
    const b = beat(2);
    const grow = ramp(b, 0.7, 1.5) * (1 - ramp(b, 1.9, 2.5));
    const linked = ramp(b, 2.8, 3.3);
    const time = stage.reduced ? 0 : clock.elapsedTime;
    WORDS.forEach((w, i) => {
      const g = groups.current[i];
      if (!g) return;
      const go = ramp(b, 1.85 + (i % 7) * 0.04, 2.55 + (i % 7) * 0.05);
      const p = POSITIONS[i];
      g.position.set(
        mix(grid[i][0], p[0], go),
        mix(grid[i][1], p[1], go) + Math.sin(time * 0.5 + i) * 0.05 * go,
        mix(0, p[2], go) + Math.sin(go * Math.PI) * 1.5,
      );
      g.quaternion.copy(camera.quaternion);
      const chosen = w === word;
      const related = chosen || near.some((n) => n.word === w);
      dots.current[i]?.scale.setScalar(Math.max(0.001, go * (chosen && linked > 0.5 ? 0.36 : 0.22)));
      tags.current[i]?.position.setY(chosen && below ? mix(0.3, -0.42, linked) : 0.3);
      const name = names.current[i];
      if (name) name.opacity = mix(1, related ? 1 : 0.5, linked);
      VECTORS[w].forEach((v, d) => {
        const h = Math.max(0.001, grow * (0.05 + v * 0.45));
        temp.position.set(g.position.x + (d - (DIMS - 1) / 2) * 0.2, g.position.y - 0.74 + h / 2, g.position.z);
        temp.scale.set(0.14, h, 0.14);
        temp.updateMatrix();
        bars.current?.setMatrixAt(i * DIMS + d, temp.matrix);
      });
    });
    if (bars.current) {
      bars.current.instanceMatrix.needsUpdate = true;
      bars.current.visible = grow > 0.002;
    }
    links.current.forEach((line) => { if (line) line.material.opacity = linked; });
    if (frame.current) (frame.current.material as THREE.LineBasicMaterial).opacity = ramp(b, 2.1, 2.9) * 0.28;
  });

  return (
    <group>
      <lineSegments ref={frame} geometry={box} raycast={() => null}>
        <lineBasicMaterial color={COLORS.dim} transparent opacity={0} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={bars} args={[undefined, undefined, WORDS.length * DIMS]} frustumCulled={false} raycast={() => null}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {near.map((n, k) => (
        <Line
          key={`${word}-${n.word}`} ref={(l) => { links.current[k] = l as Line2 | null; }}
          points={[POSITIONS[at], POSITIONS[WORDS.indexOf(n.word)]]}
          color={COLORS.amber} lineWidth={2.4 - k * 0.5} transparent opacity={0} depthWrite={false} raycast={() => null}
        />
      ))}
      {WORDS.map((w, i) => (
        <group key={w} ref={(g) => { groups.current[i] = g; }}>
          <sprite ref={(s) => { dots.current[i] = s; }} raycast={() => null}>
            <spriteMaterial map={dotTexture()} color={GROUP_COLORS[groupOf(i)]} depthWrite={false} toneMapped={false} />
          </sprite>
          <Label
            text={w} height={0.46} position={[0, 0.3, 0.02]} meshRef={(m) => { tags.current[i] = m; }} color={w === word ? COLORS.amber : COLORS.text} onTop
            materialRef={(m) => { names.current[i] = m; }}
          />
          <mesh
            visible={false} position={[0, 0.15, 0]}
            onClick={(e) => { if (!overPage(e)) { e.stopPropagation(); set({ word: w }); } }}
            onPointerOver={(e) => { if (!overPage(e)) document.body.style.cursor = "pointer"; }}
            onPointerOut={() => { document.body.style.cursor = ""; }}
          >
            <planeGeometry args={[1.6, 0.9]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
