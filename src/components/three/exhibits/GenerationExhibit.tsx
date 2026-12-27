"use client";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { mix, ramp, stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { predict, softmax, type Candidate } from "@/lib/tiny-model";
import { percent } from "@/components/ui/Panel";
import { Label, labelWidth } from "../Label";
import { beat, COLORS } from "../shared";

const COLUMNS = 6;
const FLOOR = -2.5;
const TALL = 4.2;
const PROMPT = ["there", "was", "a"];

type Moment = { words: string[]; candidates: Candidate[]; fresh: boolean };

/** The scroll story: the tiny model's own top choice at every step. */
const STORY: Moment[] = (() => {
  const steps: Moment[] = [];
  let words = PROMPT;
  for (let i = 0; i < 7 && words.at(-1) !== "."; i++) {
    const { candidates } = predict(words);
    steps.push({ words, candidates, fresh: i > 0 });
    words = [...words, candidates[0].word];
  }
  steps.push({ words, candidates: [], fresh: true });
  return steps;
})();

const chosen = new THREE.Color(COLORS.amber);
const resting = new THREE.Color("#a39d8f");
const colX = (i: number) => (i - (COLUMNS - 1) / 2) * 1.5;

function Sentence({ words, fresh }: { words: string[]; fresh: boolean }) {
  const shown = words.slice(-7);
  const widths = shown.map((w) => labelWidth(w, 0.62) - 0.05);
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = Math.min(1, 8.8 / total);
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <group position={[0, 2.95, 0]} scale={scale}>
      {shown.map((w, i) => (
        <Label
          key={`${words.length - shown.length + i}-${w}`} text={w} height={0.62} weight={600}
          position={[starts[i] + widths[i] / 2 - total / 2, 0, 0]}
          color={fresh && i === shown.length - 1 ? COLORS.amber : COLORS.text}
        />
      ))}
    </group>
  );
}

export function GenerationExhibit() {
  const generation = useLab((s) => s.generation);
  const [step, setStep] = useState(0);
  const [inLab, setInLab] = useState(false);
  const [labels, setLabels] = useState<{ word: string; value: string }[]>([]);
  const shownLabels = useRef("");
  const bars = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const tags = useRef<(THREE.Group | null)[]>([]);
  const heights = useRef<number[]>(new Array(COLUMNS).fill(0));

  const useLabData = inLab && generation.words.length > 0;
  const moment: Moment = useLabData
    ? { words: generation.words, candidates: generation.candidates, fresh: generation.words.length > generation.promptLength }
    : STORY[step];

  useFrame((_, dt) => {
    const b = beat(5);
    const lab = stage.lab[5] > 0.5;
    if (lab !== inLab) setInLab(lab);
    const wanted = Math.min(STORY.length - 1, Math.floor(Math.max(0, b - 2.95) * STORY.length));
    if (wanted !== step) setStep(wanted);

    const top = moment.candidates.slice(0, COLUMNS);
    let goals = top.map((c) => c.prob);
    let values = goals.map(percent);
    if (!useLabData && step === 0) {
      const logits = moment.candidates.map((c) => c.logit);
      const heat = mix(1, mix(0.25, 2.6, ramp(b, 2.15, 2.85)), ramp(b, 1.95, 2.1) * (1 - ramp(b, 2.9, 3)));
      const probs = softmax(logits, heat);
      const toProb = ramp(b, 1, 1.6);
      // Before softmax, columns show raw scores: shifted to sit above the floor.
      goals = top.map((c, i) => mix(0.06 + (c.logit + 4) * 0.12, probs[i], toProb));
      values = top.map((c, i) => (b < 1.2 ? c.logit.toFixed(1) : percent(probs[i])));
    }
    const key = top.map((c, i) => c.word + values[i]).join();
    if (key !== shownLabels.current) {
      shownLabels.current = key;
      setLabels(top.map((c, i) => ({ word: c.word, value: values[i] })));
    }
    // The axis stretches to 50%, and further only when one word goes beyond that.
    const axis = TALL / Math.max(0.5, ...goals);
    const ease = stage.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.05) * 8);
    const rise = ramp(stage.arrive[5], 0.5, 1);
    const best = goals.indexOf(Math.max(...goals));
    for (let i = 0; i < COLUMNS; i++) {
      const goal = Math.max(0, goals[i] ?? 0) * axis * rise;
      heights.current[i] = mix(heights.current[i], goal, ease);
      const h = Math.max(0.02, heights.current[i]);
      const bar = bars.current[i];
      if (bar) {
        bar.scale.y = h;
        bar.visible = i < top.length;
      }
      tags.current[i]?.position.set(colX(i), FLOOR + h + 0.36, 0);
      const mat = mats.current[i];
      if (mat) {
        const lit = useLabData ? generation.picked === i : i === best;
        mat.color.lerp(lit ? chosen : resting, ease);
      }
    }
  });

  return (
    <group>
      <directionalLight position={[3, 5, 8]} intensity={1.3} />
      <Sentence words={moment.words} fresh={moment.fresh} />
      <mesh position={[0, FLOOR - 0.06, 0]} raycast={() => null}>
        <boxGeometry args={[COLUMNS * 1.5 + 0.3, 0.06, 1.7]} />
        <meshBasicMaterial color="#3a3833" />
      </mesh>
      {Array.from({ length: COLUMNS }, (_, i) => (
        <group key={i}>
          <group ref={(g) => { bars.current[i] = g; }} position={[colX(i), FLOOR, 0]}>
            <RoundedBox args={[0.95, 1, 0.95]} radius={0.05} position-y={0.5} raycast={() => null}>
              <meshStandardMaterial
                ref={(m) => { mats.current[i] = m; }}
                color="#a39d8f" roughness={0.6}
              />
            </RoundedBox>
          </group>
          <group ref={(g) => { tags.current[i] = g; }}>
            {labels[i] && <Label text={labels[i].word} height={0.48} color={COLORS.text} onTop />}
          </group>
          {labels[i] && <Label text={labels[i].value} height={0.44} color={COLORS.dim} position={[colX(i), FLOOR - 0.42, 0.9]} />}
        </group>
      ))}
    </group>
  );
}
