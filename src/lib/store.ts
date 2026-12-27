import { create } from "zustand";
import type { Ending } from "./attention";
import type { Candidate } from "./tiny-model";
import { DEFAULT_TOKENS, type Token } from "./tokenizer";

export type Part = "attention" | "feedforward" | "shortcut";
export type Quality = "low" | "high";

type Lab = {
  active: number;
  sceneReady: boolean;
  webgl: boolean | null;
  glossary: string | null;

  feed: { text: string; run: number } | null;
  tokens: Token[];
  word: string;
  attention: { from: number; ending: Ending; causal: boolean };
  transformer: { layer: number; part: Part | null };
  generation: { words: string[]; promptLength: number; candidates: Candidate[]; picked: number | null };
  windowSize: number;

  set: (patch: Partial<Omit<Lab, "set">>) => void;
};

export const useLab = create<Lab>((set) => ({
  active: 0,
  sceneReady: false,
  webgl: null,
  glossary: null,
  feed: null,
  tokens: DEFAULT_TOKENS,
  word: "cat",
  attention: { from: 7, ending: "tired", causal: false },
  transformer: { layer: 1, part: null },
  generation: { words: [], promptLength: 0, candidates: [], picked: null },
  windowSize: 12,
  set,
}));
