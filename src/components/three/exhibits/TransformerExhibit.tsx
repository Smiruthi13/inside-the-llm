"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab, type Quality } from "@/lib/store";
import { Label } from "../Label";
import { beat, COLORS, glowTexture, overPage } from "../shared";

const TOKENS = ["The", "cat", "sat", "on", "the"];
export const LAYERS = 4;
const LANE = 1.25;
const laneX = (i: number) => (i - (TOKENS.length - 1) / 2) * LANE;
const PITCH = 2.05;
const layerY = (l: number) => (l - (LAYERS - 1) / 2) * PITCH;
const ATT = -0.42;
const FFN = 0.46;

/** Fine links between every pair of lanes on an attention plate. */
function useLinks() {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let a = 0; a < TOKENS.length; a++)
      for (let b = a + 1; b < TOKENS.length; b++) {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(laneX(a), 0, 0),
          new THREE.Vector3((laneX(a) + laneX(b)) / 2, 0, (b - a) * 0.55),
          new THREE.Vector3(laneX(b), 0, 0),
        ).getPoints(14);
        for (let k = 0; k < curve.length - 1; k++) pts.push(curve[k], curve[k + 1]);
      }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

function Layer({ index, links }: { index: number; links: THREE.BufferGeometry }) {
  const set = useLab((s) => s.set);
  const group = useRef<THREE.Group>(null);
  const plate = useRef<THREE.MeshPhysicalMaterial>(null);
  const link = useRef<THREE.LineBasicMaterial>(null);
  const boxes = useRef<THREE.InstancedMesh>(null);
  const boxMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const loop = useRef<THREE.MeshBasicMaterial>(null);

  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    TOKENS.forEach((_, i) => {
      o.position.set(laneX(i), FFN, 0);
      o.updateMatrix();
      boxes.current?.setMatrixAt(i, o.matrix);
    });
    if (boxes.current) boxes.current.instanceMatrix.needsUpdate = true;
  }, []);

  const values = useRef({ att: 1, ffn: 1, loop: 0.3 });
  useFrame((_, dt) => {
    const b = beat(4);
    const lab = ramp(stage.lab[4], 0.3, 0.8);
    const { layer, part } = useLab.getState().transformer;
    const open = ramp(b, 0.1 + index * 0.12, 0.75 + index * 0.12);
    const ease = stage.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 6);

    const inStory = ramp(b, 0.8, 1.1) * (1 - ramp(b, 2.8, 3.1));
    const storyAtt = mix(1, 0.12, inStory * ramp(b, 1.8, 2.1));
    const storyFfn = mix(1, 0.12, inStory * (1 - ramp(b, 1.8, 2.1)));
    const mine = layer === index;
    const dim = mine ? 1 : 0.16;
    const labAtt = dim * (part && part !== "attention" ? 0.35 : 1);
    const labFfn = dim * (part && part !== "feedforward" ? 0.35 : 1);
    const v = values.current;
    v.att = mix(v.att, mix(storyAtt, labAtt, lab), ease);
    v.ffn = mix(v.ffn, mix(storyFfn, labFfn, lab), ease);
    v.loop = mix(v.loop, mix(0.35, mine ? (part === "shortcut" ? 1 : 0.35) : 0.08, lab), ease);

    if (group.current) {
      group.current.position.y = layerY(index) * mix(0.25, 1, open);
      group.current.position.z = mix(group.current.position.z, lab * (mine ? 0.7 : 0), ease);
    }
    if (plate.current) plate.current.opacity = 0.08 + v.att * 0.4;
    if (link.current) link.current.opacity = v.att * 0.85;
    if (boxMat.current) boxMat.current.opacity = 0.08 + v.ffn * 0.75;
    if (loop.current) loop.current.opacity = v.loop;
  });

  const choose = (part: "attention" | "feedforward") => ({
    onClick: (e: { nativeEvent: Event; stopPropagation: () => void }) => {
      if (overPage(e)) return;
      e.stopPropagation();
      set({ transformer: { layer: index, part } });
    },
    onPointerOver: (e: { nativeEvent: Event }) => { if (!overPage(e)) document.body.style.cursor = "pointer"; },
    onPointerOut: () => { document.body.style.cursor = ""; },
  });
  const width = TOKENS.length * LANE + 0.3;

  return (
    <group ref={group} position-y={layerY(index)}>
      <mesh position-y={ATT} {...choose("attention")}>
        <boxGeometry args={[width, 0.1, 2.6]} />
        <meshPhysicalMaterial ref={plate} color={COLORS.blue} emissive={COLORS.blue} emissiveIntensity={0.35} roughness={0.25} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <lineSegments geometry={links} position-y={ATT + 0.08} raycast={() => null}>
        <lineBasicMaterial ref={link} color={COLORS.cyan} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </lineSegments>
      <instancedMesh ref={boxes} args={[undefined, undefined, TOKENS.length]} frustumCulled={false} {...choose("feedforward")}>
        <boxGeometry args={[0.72, 0.62, 0.72]} />
        <meshPhysicalMaterial ref={boxMat} color={COLORS.violet} emissive={COLORS.violet} emissiveIntensity={0.28} roughness={0.3} transparent opacity={0.8} depthWrite={false} />
      </instancedMesh>
      {/* The shortcut path that carries each token's earlier numbers around the block. */}
      <mesh position={[width / 2 + 0.05, 0.05, 0]} rotation-z={-Math.PI / 2} raycast={() => null}>
        <torusGeometry args={[0.72, 0.03, 8, 32, Math.PI]} />
        <meshBasicMaterial ref={loop} color="#e08bff" transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

export function TransformerExhibit({ quality }: { quality: Quality }) {
  const links = useLinks();
  const per = quality === "high" ? 26 : 16;
  const total = per * TOKENS.length;
  const flow = useRef<THREE.Points>(null);
  const clock = useRef(0);
  const colours = useMemo(() => {
    const a = new THREE.Color("#c9d4ff");
    const z = new THREE.Color(COLORS.cyan);
    return { a, z, c: new THREE.Color() };
  }, []);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    return g;
  }, [total]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    clock.current += stage.reduced ? 0 : Math.min(dt, 0.05) * 0.055;
    const open = ramp(beat(4), 0.1, 1);
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const col = geometry.attributes.color as THREE.BufferAttribute;
    const bottom = layerY(0) - 1.6;
    const height = layerY(LAYERS - 1) + 1.6 - bottom;
    for (let i = 0; i < total; i++) {
      const lane = i % TOKENS.length;
      const t = (clock.current + Math.floor(i / TOKENS.length) / per + lane * 0.006) % 1;
      const y = bottom + t * height;
      // On an attention plate, sparks swing out towards the other lanes and back.
      const local = ((y - layerY(0) - ATT) / PITCH + 10) % 1;
      const near = Math.exp(-Math.pow(Math.min(local, 1 - local) * 9, 2));
      const side = (i * 7) % 3 === 0 ? (lane < 2 ? 1 : -1) * LANE * near : 0;
      pos.setXYZ(i, laneX(lane) + side, y * mix(0.25, 1, open), near * 0.35);
      const c = colours.c.lerpColors(colours.a, colours.z, t);
      col.setXYZ(i, c.r, c.g, c.b);
    }
    pos.needsUpdate = col.needsUpdate = true;
  });

  return (
    <group>
      <directionalLight position={[4, 6, 8]} intensity={1.4} />
      {Array.from({ length: LAYERS }, (_, i) => <Layer key={i} index={i} links={links} />)}
      <points ref={flow} geometry={geometry} frustumCulled={false} raycast={() => null}>
        <pointsMaterial map={glowTexture()} size={0.36} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      {TOKENS.map((t, i) => <Label key={i} text={t} height={0.5} position={[laneX(i), layerY(0) - 1.85, 0]} />)}
    </group>
  );
}
