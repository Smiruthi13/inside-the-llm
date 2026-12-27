"use client";
import type { ReactNode } from "react";
import { attentionWeights, sentence } from "@/lib/attention";
import { POSITIONS, WORDS } from "@/lib/embeddings";
import { useLab } from "@/lib/store";
import { predict } from "@/lib/tiny-model";
import { showToken, tokenColor } from "@/lib/tokenizer";

const T = ({ x, y, children, size = 15, fill = "#eeebe4" }: { x: number; y: number; children: ReactNode; size?: number; fill?: string }) => (
  <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" dominantBaseline="middle" fontWeight={600} stroke="#0e0e0d" strokeWidth={fill === "#0e0e0d" ? 0 : 5} paintOrder="stroke">{children}</text>
);

const nodes = Array.from({ length: 26 }, (_, i) => {
  const r = 70 + ((i * 53) % 110);
  return [200 + Math.cos(i * 2.4) * r, 200 + Math.sin(i * 2.4) * r];
});

function Network({ broken = false }: { broken?: boolean }) {
  return (
    <g>
      {nodes.map(([x, y], i) => {
        const [a, b] = nodes[(i + 5) % nodes.length];
        return (
          <g key={i} stroke="#6e6a61" strokeWidth={1.2}>
            <line x1={x} y1={y} x2={a} y2={b} strokeDasharray={broken ? "10 26" : undefined} opacity={0.7} />
            <circle cx={x} cy={y} r={4} fill="#e6e0d2" stroke="none" opacity={broken && i % 3 ? 0.3 : 1} />
          </g>
        );
      })}
      <circle cx={200} cy={200} r={38} fill="#e6e0d2" />
      <line x1={200} y1={200} x2={222} y2={176} stroke="#0e0e0d" strokeWidth={7} strokeLinecap="round" />
      {broken && <><T x={110} y={60} size={20}>always</T><T x={300} y={340} size={20}>never</T><T x={320} y={90} size={20}>source?</T></>}
    </g>
  );
}

function Tokens() {
  const tokens = useLab((s) => s.tokens);
  return tokens.slice(0, 12).map((t, i) => {
    const [x, y] = [75 + (i % 3) * 125, 80 + Math.floor(i / 3) * 75];
    return (
      <g key={i}>
        <rect x={x - 56} y={y - 26} width={112} height={52} rx={8} fill={tokenColor(i)} />
        <T x={x} y={y - 7} size={17} fill="#0e0e0d">{showToken(t.text).slice(0, 11)}</T>
        <T x={x} y={y + 13} size={12} fill="#0e0e0d">{t.id}</T>
      </g>
    );
  });
}

function Space() {
  const word = useLab((s) => s.word);
  return WORDS.map((w, i) => {
    const [x, y] = [200 + POSITIONS[i][0] * 38, 200 - POSITIONS[i][1] * 38];
    return <g key={w}><circle cx={x} cy={y + 12} r={3} fill={w === word ? "#f2b33d" : "#a9a59c"} /><T x={x} y={y} size={13} fill={w === word ? "#f2b33d" : undefined}>{w}</T></g>;
  });
}

function Links() {
  const { from, ending, causal } = useLab((s) => s.attention);
  const weights = attentionWeights(from, ending, causal);
  const at = (i: number) => {
    const a = -Math.PI * 0.72 + (i / 11) * Math.PI * 2;
    return [200 + Math.cos(a) * 155, 200 + Math.sin(a) * 135];
  };
  const [fx, fy] = at(from);
  return (
    <g>
      {weights.map((w, i) => i !== from && <path key={i} d={`M${fx} ${fy} Q200 200 ${at(i).join(" ")}`} stroke="#f2b33d" strokeWidth={w * 18} opacity={0.3 + w} fill="none" />)}
      {sentence(ending).map((w, i) => <T key={i} x={at(i)[0]} y={at(i)[1]} size={18} fill={i === from ? "#f2b33d" : undefined}>{w}</T>)}
    </g>
  );
}

function Layers() {
  const { layer } = useLab((s) => s.transformer);
  return [3, 2, 1, 0].map((l, row) => (
    <g key={l} opacity={l === layer ? 1 : 0.5} transform={`translate(0 ${40 + row * 88})`}>
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={78 + i * 52} y={0} width={36} height={28} rx={5} fill="#a189d8" />)}
      <rect x={66} y={42} width={268} height={14} rx={4} fill="#5b8bd6" />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={96 + i * 52} x2={96 + i * 52} y1={28} y2={88} stroke="#a9a59c" strokeWidth={2} />)}
    </g>
  ));
}

function Bars() {
  const generation = useLab((s) => s.generation);
  const top = (generation.words.length ? generation.candidates : predict(["there", "was", "a"]).candidates).slice(0, 5);
  return top.map((c, i) => (
    <g key={c.word}>
      <rect x={42 + i * 66} y={330 - c.prob * 250} width={50} height={c.prob * 250} rx={4} fill={i === (generation.words.length ? generation.picked : 0) ? "#f2b33d" : "#a39d8f"} />
      <T x={67 + i * 66} y={350}>{c.word}</T>
    </g>
  ));
}

const DRAWINGS = [Network, Tokens, Space, Links, Layers, Bars, () => <Network broken />];

/** Drawn when WebGL is unavailable. Every experiment still works and updates these. */
export function FlatExhibit() {
  const active = useLab((s) => s.active);
  const Drawing = DRAWINGS[active];
  return (
    <div className="fixed inset-0" aria-hidden>
      <svg viewBox="0 0 400 400" className="absolute inset-x-0 top-14 mx-auto h-[42svh] min-[900px]:inset-x-auto min-[900px]:right-[6vw] min-[900px]:top-[12svh] min-[900px]:h-[76svh]">
        <Drawing />
      </svg>
    </div>
  );
}
