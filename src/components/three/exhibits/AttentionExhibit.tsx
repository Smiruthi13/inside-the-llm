"use client";
import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Line2 } from "three-stdlib";
import { attentionWeights, sentence } from "@/lib/attention";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab, type Quality } from "@/lib/store";
import { Label, labelWidth } from "../Label";
import { beat, COLORS, dotTexture, overPage, roundedShape, seeded } from "../shared";

const COUNT = 11;
/** Words sit clockwise around an ellipse so every link has clear space to cross. */
const SPOTS = Array.from({ length: COUNT }, (_, i) => {
  const a = Math.PI * 0.72 - (i / COUNT) * Math.PI * 2;
  return new THREE.Vector3(Math.cos(a) * 4.1, Math.sin(a) * 3.1, 0);
});
const curveBetween = (from: number, to: number) => {
  const [a, b] = [SPOTS[from], SPOTS[to]];
  const mid = a.clone().add(b).multiplyScalar(0.28);
  mid.z = 1.1 + a.distanceTo(b) * 0.22;
  return new THREE.QuadraticBezierCurve3(b, mid, a);
};

export function AttentionExhibit({ quality }: { quality: Quality }) {
  const { from, ending, causal } = useLab((s) => s.attention);
  const set = useLab((s) => s.set);
  const words = useMemo(() => sentence(ending), [ending]);
  const weights = useMemo(() => attentionWeights(from, ending, causal), [from, ending, causal]);
  const curves = useMemo(() => words.map((_, to) => (to === from ? null : curveBetween(from, to))), [words, from]);
  const lines = useRef<(Line2 | null)[]>([]);
  const chips = useRef<(THREE.Mesh | null)[]>([]);
  const names = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const shown = useRef<number[]>(new Array(COUNT).fill(0));
  const total = quality === "high" ? 150 : 80;

  const flow = useMemo(() => {
    const random = seeded(3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    return { geometry, bits: Array.from({ length: total }, () => ({ t: random(), to: -1, speed: 0.25 + random() * 0.25 })) };
  }, [total]);
  useEffect(() => () => flow.geometry.dispose(), [flow]);

  const flowMat = useRef<THREE.PointsMaterial>(null);
  const p = useMemo(() => new THREE.Vector3(), []);
  const hot = useMemo(() => new THREE.Color("#7d5a1c"), []);
  const cold = useMemo(() => new THREE.Color(COLORS.chip), []);
  const pick = useMemo(() => new THREE.Color(COLORS.amber), []);

  useFrame((_, dt) => {
    const b = beat(3);
    const step = Math.min(dt, 0.05);
    const focus = ramp(b, 0.35, 0.8);
    const connect = ramp(b, 0.9, 1.5);
    const weigh = ramp(b, 2.7, 3.4);
    const ease = stage.reduced ? 1 : 1 - Math.exp(-step * 6);

    for (let i = 0; i < COUNT; i++) {
      // Links start out equal, then strengthen or weaken into their weights.
      const goal = connect * mix(weights[i] > 0 ? 1 / COUNT : 0, weights[i], weigh);
      shown.current[i] = mix(shown.current[i], goal, ease);
      const w = shown.current[i];
      const line = lines.current[i];
      if (line) {
        line.material.linewidth = 0.6 + w * 15;
        line.material.opacity = Math.min(1, w * 3.4);
        line.visible = w > 0.004;
      }
      const chip = chips.current[i];
      if (chip) {
        const mat = chip.material as THREE.MeshBasicMaterial;
        if (i === from) mat.color.lerpColors(cold, pick, focus);
        else mat.color.lerpColors(cold, hot, Math.min(1, w * 2.6));
      }
      const name = names.current[i];
      if (name) {
        const masked = causal && i > from;
        name.color.set(i === from && focus > 0.5 ? COLORS.ink : COLORS.text);
        name.opacity = masked ? 0.3 : 1;
      }
    }

    if (flowMat.current) flowMat.current.opacity = connect * 0.95;
    if (stage.reduced || connect < 0.01) {
      flow.geometry.setDrawRange(0, 0);
      // Forget old routes, so sparks never suggest a link that isn't there.
      flow.bits.forEach((bit) => { bit.to = -1; });
      return;
    }
    flow.geometry.setDrawRange(0, total);
    const pos = flow.geometry.attributes.position as THREE.BufferAttribute;
    flow.bits.forEach((bit, i) => {
      bit.t += step * bit.speed;
      if (bit.t > 1 || !curves[bit.to] || weights[bit.to] === 0) {
        bit.t %= 1;
        // Each spark picks its source in proportion to the current weights.
        const pull = weights.map((w, k) => (k === from || w === 0 ? 0 : mix(1 / COUNT, w, weigh)));
        let r = Math.random() * pull.reduce((a, w) => a + w, 0);
        bit.to = pull.findIndex((w) => w > 0 && (r -= w) <= 0);
      }
      const curve = curves[bit.to];
      if (curve) curve.getPoint(bit.t, p);
      else p.set(0, 0, -1000); // Nothing to draw from, so keep it out of sight.
      pos.setXYZ(i, p.x, p.y, p.z);
    });
    pos.needsUpdate = true;
  });

  return (
    <group>
      {curves.map((curve, to) =>
        curve ? (
          <Line
            key={`${from}-${to}`} ref={(l) => { lines.current[to] = l as Line2 | null; }}
            points={curve.getPoints(28)} color={weights[to] > 0.14 ? COLORS.amber : COLORS.dim}
            lineWidth={1} transparent opacity={0} depthWrite={false} raycast={() => null}
          />
        ) : null,
      )}
      <points geometry={flow.geometry} frustumCulled={false} raycast={() => null}>
        <pointsMaterial ref={flowMat} map={dotTexture()} size={0.11} color={COLORS.text} transparent opacity={0} depthWrite={false} />
      </points>
      {words.map((word, i) => (
        <group key={i} position={SPOTS[i]}>
          <mesh
            ref={(m) => { chips.current[i] = m; }} renderOrder={9}
            onClick={(e) => {
              if (overPage(e)) return;
              e.stopPropagation();
              set({ attention: { from: i, ending, causal } });
            }}
            onPointerOver={(e) => { if (!overPage(e)) document.body.style.cursor = "pointer"; }}
            onPointerOut={() => { document.body.style.cursor = ""; }}
          >
            <shapeGeometry args={[roundedShape(labelWidth(word, 0.6) + 0.35, 0.82, 0.14)]} />
            <meshBasicMaterial color={COLORS.chip} transparent depthTest={false} toneMapped={false} />
          </mesh>
          <Label text={word} height={0.6} position={[0, 0, 0.03]} onTop materialRef={(m) => { names.current[i] = m; }} />
        </group>
      ))}
    </group>
  );
}
