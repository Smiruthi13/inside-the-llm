"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";
import { COLORS, seeded } from "./shared";

const UP = new THREE.Vector3(0, 1, 0);
const still = new THREE.Color("#d9d3c5");
const working = new THREE.Color(COLORS.amber);

type Props = { radius?: number; count?: number; activity?: RefObject<number> };

/**
 * The model itself, drawn as a ball of small dials. Each dial stands for a parameter.
 * They only turn while `activity` is above zero, which is when the model is learning.
 */
export function Core({ radius = 1.5, count = 260, activity }: Props) {
  const faces = useRef<THREE.InstancedMesh>(null);
  const marks = useRef<THREE.InstancedMesh>(null);
  const faceMat = useRef<THREE.MeshStandardMaterial>(null);
  const phase = useRef(0);
  const before = useRef(0);
  const drawn = useRef(false);

  const { dials, face, mark } = useMemo(() => {
    const random = seeded(31);
    const size = radius * Math.sqrt(2.5 / count);
    const dials = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.39996;
      const normal = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
      return {
        at: normal.clone().multiplyScalar(radius),
        facing: new THREE.Quaternion().setFromUnitVectors(UP, normal),
        rest: random() * Math.PI * 2, speed: 0.6 + random(), offset: random() * Math.PI * 2,
      };
    });
    const face = new THREE.CylinderGeometry(size * 0.86, size, size * 0.6, 20);
    const mark = new THREE.BoxGeometry(size * 0.24, size * 0.12, size * 0.78);
    mark.translate(0, size * 0.33, -size * 0.4);
    return { dials, face, mark };
  }, [radius, count]);
  useEffect(() => () => { face.dispose(); mark.dispose(); }, [face, mark]);
  useEffect(() => { drawn.current = false; }, [dials]);

  const temp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), one: new THREE.Vector3(1, 1, 1) }), []);
  useFrame((_, dt) => {
    const active = activity?.current ?? 0;
    // Without motion, the dials step straight to their new setting.
    if (stage.reduced) phase.current += active > before.current + 0.3 ? 1.2 : 0;
    else phase.current += Math.min(dt, 0.05) * active * 1.6;
    const moved = active > 0.001 || active !== before.current;
    before.current = active;
    faceMat.current?.color.lerpColors(still, working, Math.min(1, active * 1.5));
    if (drawn.current && !moved) return;
    if (!faces.current || !marks.current) return;
    dials.forEach((d, i) => {
      temp.q.setFromAxisAngle(UP, d.rest + Math.sin(phase.current * d.speed + d.offset) * 1.7).premultiply(d.facing);
      temp.m.compose(d.at, temp.q, temp.one);
      faces.current!.setMatrixAt(i, temp.m);
      marks.current!.setMatrixAt(i, temp.m);
    });
    faces.current.instanceMatrix.needsUpdate = marks.current.instanceMatrix.needsUpdate = true;
    drawn.current = true;
  });

  return (
    <group>
      <mesh raycast={() => null}>
        <sphereGeometry args={[radius * 0.97, 48, 32]} />
        <meshStandardMaterial color="#1f1e1b" roughness={0.9} />
      </mesh>
      <instancedMesh ref={faces} args={[face, undefined, count]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial ref={faceMat} color="#d9d3c5" roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={marks} args={[mark, undefined, count]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial color="#2b2925" />
      </instancedMesh>
    </group>
  );
}
