"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ramp, stage } from "@/lib/stage";
import { useLab, type Quality } from "@/lib/store";
import { splitWords } from "@/lib/tiny-model";
import { Core } from "../Core";
import { Label } from "../Label";
import { beat, COLORS, fogUniforms, dotTexture, seeded } from "../shared";

const LINES = ["every word", "leaves a trace", "of the words", "around it"];
const STREAM = [
  "once", "language", "because", "the", "rain", "remember", "and", "story", "bright", "if",
  "question", "sea", "why", "letter", "morning", "between", "you", "said",
];

/** Samples points from rendered text, so the particles open as readable writing. */
function textPoints(count: number, random: () => number) {
  const w = 640;
  const h = 460;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona") || "sans-serif";
  ctx.font = `700 92px ${family}, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  LINES.forEach((line, i) => ctx.fillText(line, w / 2, 65 + i * 110));
  const data = ctx.getImageData(0, 0, w, h).data;
  const inside: number[] = [];
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4 + 3] > 128) inside.push(x, y);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = Math.floor(random() * (inside.length / 2)) * 2;
    out[i * 3] = ((inside[k] + random() * 2) / w - 0.5) * 9.6;
    out[i * 3 + 1] = -((inside[k + 1] + random() * 2) / h - 0.5) * 6.9;
    out[i * 3 + 2] = (random() - 0.5) * 0.25;
  }
  return out;
}

function buildNetwork(particles: number, nodeCount: number) {
  const random = seeded(7);
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const y = 1 - (2 * (i + 0.5)) / nodeCount;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    nodes.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(2.4 + random() * 2.1));
  }
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  nodes.forEach((node, i) => {
    nodes
      .map((other, j) => ({ j, d: node.distanceTo(other) }))
      .filter(({ j }) => j > i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => edges.push([node, nodes[j]]));
  });
  const net = new Float32Array(particles * 3);
  const rand = new Float32Array(particles);
  const isNode = new Float32Array(particles);
  const p = new THREE.Vector3();
  for (let i = 0; i < particles; i++) {
    rand[i] = random();
    if (i < nodeCount * 5) {
      p.copy(nodes[i % nodeCount]);
      if (i >= nodeCount) p.addScalar((random() - 0.5) * 0.14);
      isNode[i] = i < nodeCount ? 1 : 0.35;
    } else {
      const [a, b] = edges[Math.floor(random() * edges.length)];
      p.lerpVectors(a, b, random());
    }
    p.toArray(net, i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(textPoints(particles, random), 3));
  geometry.setAttribute("aNet", new THREE.BufferAttribute(net, 3));
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
  geometry.setAttribute("aNode", new THREE.BufferAttribute(isNode, 1));
  const lines = new THREE.BufferGeometry().setFromPoints(edges.flat());
  return { geometry, lines };
}

/** Words drifting into the core along curved paths. */
function Stream({ words, once = false }: { words: string[]; once?: boolean }) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const clock = useRef(0);
  const starts = useMemo(() => {
    const random = seeded(once ? 5 : 23);
    return words.map((_, i) => {
      const a = once ? Math.PI + (i / words.length - 0.5) * 1.6 : i * 2.39996;
      return new THREE.Vector3(Math.cos(a) * 5, Math.sin(a) * 4.4, 0.3 + random() * 1.4);
    });
  }, [words, once]);
  useFrame(({ camera }, dt) => {
    clock.current += stage.reduced ? 0 : Math.min(dt, 0.05);
    const on = once ? 1 : ramp(beat(0), 0.7, 1.4) * (1 - ramp(beat(0), 2.9, 3.5));
    words.forEach((_, i) => {
      const mesh = meshes.current[i];
      const mat = mats.current[i];
      if (!mesh || !mat) return;
      const t = once
        ? Math.min(1, Math.max(0, clock.current * 0.55 - i * 0.12))
        : (clock.current * 0.07 + i / words.length) % 1;
      const pull = t * t;
      const swirl = pull * 1.6;
      const s = starts[i];
      mesh.position
        .set(s.x * Math.cos(swirl) - s.y * Math.sin(swirl), s.x * Math.sin(swirl) + s.y * Math.cos(swirl), s.z)
        .multiplyScalar(1 - pull * 0.9);
      mesh.quaternion.copy(camera.quaternion);
      mat.opacity = on * ramp(t, 0, 0.15) * (1 - ramp(t, 0.8, 0.98));
    });
  });
  return words.map((word, i) => (
    <Label
      key={i} text={word} height={once ? 0.6 : 0.42} opacity={0} color={once ? COLORS.amber : COLORS.text} onTop={once}
      meshRef={(m) => { meshes.current[i] = m; }}
      materialRef={(m) => { mats.current[i] = m; }}
    />
  ));
}

export function IntroductionExhibit({ quality }: { quality: Quality }) {
  const feed = useLab((s) => s.feed);
  const fedWords = useMemo(() => (feed ? splitWords(feed.text) : []), [feed]);
  const spin = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const lineMat = useRef<THREE.LineBasicMaterial>(null);
  const kick = useRef(0);
  const learning = useRef(0);

  const { geometry, lines } = useMemo(
    () => (quality === "high" ? buildNetwork(7000, 130) : buildNetwork(3600, 90)),
    [quality],
  );
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          ...fogUniforms,
          uMorph: { value: 0 }, uTime: { value: 0 }, uPulse: { value: 0 }, uScale: { value: 1 },
          uMap: { value: dotTexture() },
          uA: { value: new THREE.Color("#8f8a7e") }, uB: { value: new THREE.Color(COLORS.paper) },
          uText: { value: new THREE.Color(COLORS.text) }, uLearn: { value: new THREE.Color(COLORS.amber) },
        },
        vertexShader: /* glsl */ `
          attribute vec3 aNet; attribute float aRand, aNode;
          uniform float uMorph, uTime, uPulse, uScale, uFogNear, uFogFar;
          uniform vec3 uA, uB, uText, uLearn;
          varying vec3 vC; varying float vA;
          void main() {
            float m = smoothstep(aRand * .5, aRand * .5 + .5, uMorph);
            float arc = sin(m * 3.14159);
            vec3 p = mix(position, aNet, m);
            p += arc * vec3(sin(aRand * 40.0), cos(aRand * 57.0), sin(aRand * 91.0)) * 1.6;
            p += (1.0 - m) * .02 * vec3(sin(uTime + aRand * 30.0), cos(uTime * 1.2 + aRand * 50.0), 0.0);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            float wave = exp(-pow((length(aNet) - mod(uTime * 1.7, 7.0)) * 1.8, 2.0)) * uPulse * m;
            vC = mix(mix(uText, mix(uA, uB, aNode), m), uLearn, min(1.0, wave * 1.4));
            vA = (mix(.95, .4 + aNode * .6, m) + wave * .3) * (1.0 - smoothstep(uFogNear, uFogFar, -mv.z));
            float size = mix(.07, .035 + aNode * .13, m) * (1.0 + wave * .35);
            gl_PointSize = uScale * size * projectionMatrix[1][1] / -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap; varying vec3 vC; varying float vA;
          void main() {
            gl_FragColor = vec4(vC, texture2D(uMap, gl_PointCoord).a * vA);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useEffect(() => () => { geometry.dispose(); lines.dispose(); }, [geometry, lines]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => { if (feed) kick.current = 1; }, [feed]);

  useFrame(({ gl }, dt) => {
    const b = beat(0);
    const step = Math.min(dt, 0.05);
    kick.current = Math.max(0, kick.current - step * 0.22);
    const morph = ramp(b, 0.25, 1.15);
    const u = material.uniforms;
    u.uMorph.value = morph;
    u.uScale.value = gl.domElement.height / 2;
    // Learning runs through the training beat, then rests until a visitor feeds in a sentence.
    learning.current = Math.max(ramp(b, 2.7, 3.2) * (1 - ramp(stage.lab[0], 0.3, 0.8)), kick.current);
    u.uPulse.value = learning.current;
    if (!stage.reduced) u.uTime.value += step;
    if (spin.current) {
      if (!stage.reduced) spin.current.rotation.y += step * 0.06 * morph;
      if (morph < 0.02) spin.current.rotation.y = 0;
      spin.current.scale.setScalar(1 + ramp(b, 1.8, 2.6) * 0.14);
    }
    // It comes closer while the text explains the dials.
    core.current?.scale.setScalar(Math.max(0.001, ramp(b, 0.5, 1.2) * (1 + ramp(b, 1.8, 2.3) * 0.2)));
    if (lineMat.current) lineMat.current.opacity = ramp(b, 0.9, 1.6) * 0.3;
  });

  return (
    <group>
      <group ref={spin}>
        <points geometry={geometry} material={material} frustumCulled={false} raycast={() => null} />
        <lineSegments geometry={lines} raycast={() => null}>
          <lineBasicMaterial ref={lineMat} color="#8f8a7e" transparent opacity={0} depthWrite={false} />
        </lineSegments>
      </group>
      <directionalLight position={[-3, 6, 8]} intensity={1.6} />
      <group ref={core}><Core count={quality === "high" ? 260 : 170} activity={learning} /></group>
      <Stream words={STREAM} />
      {feed && <Stream key={feed.run} words={fedWords} once />}
    </group>
  );
}
