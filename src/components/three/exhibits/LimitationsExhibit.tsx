"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { Core } from "../Core";
import { Label } from "../Label";
import { beat, COLORS, seeded } from "../shared";

/** Pairs that can't both be right, plus fragments with nothing to attach to. */
const CLAIMS = ["1969", "1971", "always", "never", "source?", "she", "he", "certainly", "…", "after 2024?", "as I said", "who said?"];

export function LimitationsExhibit() {
  const shards = useRef<THREE.InstancedMesh>(null);
  const claims = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const core = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const { pieces, spots, triangle } = useMemo(() => {
    const random = seeded(19);
    const ico = new THREE.IcosahedronGeometry(3.3, 2);
    const pos = ico.attributes.position;
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const pieces = [];
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      const centre = a.clone().add(b).add(c).divideScalar(3);
      // A matrix that maps the unit triangle exactly onto this face of the sphere.
      const x = a.clone().sub(centre);
      const y = b.clone().sub(centre);
      const matrix = new THREE.Matrix4().makeBasis(x, y, centre.clone().normalize());
      pieces.push({
        matrix, centre,
        drift: centre.clone().multiplyScalar(0.15 + random() * 0.55).add(new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(2)),
        axis: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
        turn: 1 + random() * 3,
      });
    }
    ico.dispose();
    const triangle = new THREE.BufferGeometry();
    triangle.setAttribute("position", new THREE.Float32BufferAttribute([0.92, 0, 0, 0, 0.92, 0, -0.92, -0.92, 0], 3));
    const spots = CLAIMS.map((_, i) => {
      const angle = (i / CLAIMS.length) * Math.PI * 2 + 0.3;
      const r = 0.82 + random() * 0.25;
      return new THREE.Vector3(Math.cos(angle) * 4.3 * r, Math.sin(angle) * 3.7 * r, 1.4 + random() * 1.6);
    });
    return { pieces, spots, triangle };
  }, []);
  useEffect(() => () => triangle.dispose(), [triangle]);

  useLayoutEffect(() => {
    const mesh = shards.current;
    if (!mesh) return;
    const c = new THREE.Color();
    const [lo, hi] = [new THREE.Color("#4b4840"), new THREE.Color("#b9b2a2")];
    pieces.forEach((p, i) => mesh.setColorAt(i, c.lerpColors(lo, hi, (p.centre.y / 3.3 + 1) / 2)));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [pieces]);

  const temp = useMemo(() => ({ m: new THREE.Matrix4(), r: new THREE.Matrix4(), v: new THREE.Vector3() }), []);
  useFrame(({ camera }, dt) => {
    const b = beat(6);
    clock.current += stage.reduced ? 0 : Math.min(dt, 0.05);
    // The shell breaks as the story turns, and gathers again a little at the end.
    const broken = ramp(b, 0.25, 2.2) * (1 - ramp(stage.lab[6], 0.4, 1) * 0.55);
    const mesh = shards.current;
    if (mesh) {
      pieces.forEach((p, i) => {
        const sway = Math.sin(clock.current * 0.4 + i) * 0.12 * broken;
        temp.r.makeRotationAxis(p.axis, p.turn * broken + sway);
        temp.m.multiplyMatrices(temp.r, p.matrix);
        temp.v.copy(p.centre).addScaledVector(p.drift, broken);
        temp.m.setPosition(temp.v);
        mesh.setMatrixAt(i, temp.m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    core.current?.scale.setScalar(mix(1, 0.62, ramp(b, 0.5, 2)));

    const visible = Math.min(CLAIMS.length, Math.round(useLab.getState().windowSize));
    const windowed = ramp(b, 2.9, 3.4);
    CLAIMS.forEach((_, i) => {
      const claim = claims.current[i];
      const mat = mats.current[i];
      if (!claim || !mat) return;
      claim.position.copy(spots[i]);
      claim.position.y += Math.sin(clock.current * 0.5 + i * 1.7) * 0.12;
      claim.quaternion.copy(camera.quaternion);
      const appear = ramp(b, 0.7 + i * 0.09, 1.1 + i * 0.09);
      // In the context-window beat, the earliest fragments fall out of view.
      const outside = i < CLAIMS.length - Math.min(6, visible) ? windowed : 0;
      mat.opacity = appear * mix(0.95, 0.12, outside);
    });
  });

  return (
    <group>
      <directionalLight position={[4, 5, 6]} intensity={1.2} />
      <group ref={core}><Core radius={1.4} count={190} /></group>
      <instancedMesh ref={shards} args={[triangle, undefined, pieces.length]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial transparent opacity={0.34} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>
      {CLAIMS.map((claim, i) => (
        <Label
          key={claim} text={claim} height={0.52} opacity={0} color={COLORS.text} onTop
          meshRef={(m) => { claims.current[i] = m; }}
          materialRef={(m) => { mats.current[i] = m; }}
        />
      ))}
    </group>
  );
}
