"use client";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { showToken, tokenColor } from "@/lib/tokenizer";
import { Label, labelWidth } from "../Label";
import { beat, COLORS, overPage } from "../shared";

const MAX_BLOCKS = 40;
const TEXT = 0.72;
const HEIGHT = 1.05;
const UNBELIEVABLY = [2265, 9880, 153516];
const DEPTH = 0.42;
const slab = new THREE.Color("#33312c");
const ink = new THREE.Color(COLORS.ink);
const mark = new THREE.Color(COLORS.amber);
const white = new THREE.Color("#ffffff");

type Placed = { text: string; id: number; w: number; packed: [number, number]; spread: [number, number]; index: number };

/** Wraps blocks into rows, once touching and once with gaps between them. */
function layout(tokens: { text: string; id: number }[]) {
  const items = tokens.slice(0, MAX_BLOCKS).map((t) => {
    const text = showToken(t.text);
    return { text, id: t.id, w: Math.max(labelWidth(text, TEXT), labelWidth(String(t.id), TEXT)) + 0.24 };
  });
  const total = items.reduce((s, t) => s + t.w, 0);
  const limit = Math.max(9.5, Math.sqrt(total * 3.4), ...items.map((t) => t.w));
  const rows: (typeof items)[] = [[]];
  let used = 0;
  for (const item of items) {
    if (used + item.w > limit && rows.at(-1)!.length) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1)!.push(item);
    used += item.w;
  }
  const place = (gap: number, line: number) =>
    rows.flatMap((row, r) => {
      const width = row.reduce((s, t) => s + t.w + gap, -gap);
      let x = -width / 2;
      return row.map((t) => {
        const at: [number, number] = [x + t.w / 2, ((rows.length - 1) / 2 - r) * line];
        x += t.w + gap;
        return at;
      });
    });
  const packed = place(0.01, HEIGHT + 0.06);
  const spread = place(0.24, HEIGHT + 0.42);
  const blocks: Placed[] = items.map((t, i) => ({ ...t, packed: packed[i], spread: spread[i], index: i }));
  const halfW = Math.max(0.1, ...blocks.map((t) => Math.abs(t.spread[0]) + t.w / 2));
  const halfH = Math.max(0.1, ...blocks.map((t) => Math.abs(t.spread[1]) + HEIGHT / 2));
  return { blocks, scale: Math.min(1.1, 4.9 / halfW, 3.4 / halfH) };
}

function Block({ block, count }: { block: Placed; count: number }) {
  const [turned, setTurned] = useState(false);
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.MeshStandardMaterial>(null);
  const front = useRef<THREE.MeshBasicMaterial>(null);
  const colour = useMemo(() => new THREE.Color(tokenColor(block.index)), [block.index]);
  // Emoji keep their own colours, so they must not be tinted dark.
  const emoji = /\p{Extended_Pictographic}/u.test(block.text);
  const lit = useRef(0);
  const flip = useRef(0);
  const age = useRef(0);

  useFrame(({ clock }, dt) => {
    const b = beat(1);
    const order = block.index / Math.max(1, count - 1);
    const split = ramp(b, 0.55 + order * 0.5, 1.1 + order * 0.5);
    const turn = ramp(b, 1.85 + order * 0.6, 2.25 + order * 0.6);
    const inLab = stage.lab[1] > 0.4;
    const goal = inLab ? (turned ? 1 : 0) : turned ? 1 - turn : turn;
    flip.current = mix(flip.current, goal, stage.reduced ? 1 : 1 - Math.exp(-dt * 9));
    age.current = stage.reduced ? 1 : Math.min(1, age.current + dt * 1.8);
    const g = group.current;
    if (!g) return;
    const bob = stage.reduced ? 0 : Math.sin(clock.elapsedTime * 0.9 + block.index) * 0.05 * split;
    const entry = ramp(age.current * 1.5 - order * 0.5, 0, 1);
    g.position.set(
      mix(block.packed[0], block.spread[0], split),
      mix(block.packed[1], block.spread[1], split) + bob + (1 - entry) * 0.8,
      Math.sin(flip.current * Math.PI) * 1.1,
    );
    g.scale.setScalar(Math.max(0.001, entry));
    g.rotation.x = flip.current * Math.PI;
    // Marks the blocks the text is talking about: “Unbelievably”, then ID 6602. In the experiment, any block turned over.
    const spoken = block.index < 3 && UNBELIEVABLY[block.index] === block.id
      ? ramp(b, 1.25, 1.45) * (1 - ramp(b, 1.8, 1.95))
      : block.id === 6602 ? ramp(b, 3, 3.2) : 0;
    lit.current = mix(lit.current, inLab ? (turned ? 1 : 0) : spoken, stage.reduced ? 1 : 1 - Math.exp(-dt * 9));
    body.current?.color.lerpColors(slab, colour, split).lerp(mark, lit.current);
    front.current?.color.lerpColors(white, emoji ? white : ink, split);
  });

  return (
    <group
      ref={group}
      onClick={(e) => { if (!overPage(e)) { e.stopPropagation(); setTurned(!turned); } }}
      onPointerOver={(e) => { if (!overPage(e)) document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      <RoundedBox args={[block.w, HEIGHT, DEPTH]} radius={0.1} smoothness={3}>
        <meshStandardMaterial ref={body} roughness={0.6} envMapIntensity={0.7} />
      </RoundedBox>
      <Label text={block.text} height={TEXT} weight={600} materialRef={front} position={[0, 0, DEPTH / 2 + 0.03]} />
      <Label text={String(block.id)} height={TEXT} weight={600} color={COLORS.ink} position={[0, 0, -DEPTH / 2 - 0.03]} rotation={[Math.PI, 0, 0]} />
    </group>
  );
}

export function TokenizationExhibit() {
  const tokens = useLab((s) => s.tokens);
  const { blocks, scale } = useMemo(() => layout(tokens), [tokens]);
  return (
    <group scale={scale}>
      <directionalLight position={[3, 5, 8]} intensity={1.6} />
      {blocks.map((block) => (
        <Block key={`${block.index}-${block.id}`} block={block} count={blocks.length} />
      ))}
    </group>
  );
}
