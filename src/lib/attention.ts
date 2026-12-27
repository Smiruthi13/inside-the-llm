import { softmax } from "./tiny-model.ts";

/**
 * Hand-written relevance scores for one sentence, turned into weights with a real softmax.
 * They illustrate the mechanism. They were not read out of a trained model.
 */
export type Ending = "tired" | "wide";

export const sentence = (ending: Ending) => [
  "The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", ending, ".",
];

const BASE: Record<number, Record<number, number>> = {
  0: { 1: 3 },
  1: { 0: 1.2, 3: 2, 9: 1.2 },
  2: { 3: 3, 1: 1.6 },
  3: { 1: 2.4, 5: 2.6, 2: 1.8 },
  4: { 5: 3 },
  5: { 4: 1.2, 3: 2.4 },
  6: { 3: 2, 2: 1.8, 9: 2 },
  8: { 7: 2.6, 9: 2.2 },
  10: { 3: 1.4, 9: 1.6, 1: 1.2 },
};

const BY_ENDING: Record<Ending, Record<number, Record<number, number>>> = {
  tired: { 7: { 1: 3.6, 5: 1.4, 9: 2.4, 8: 1 }, 9: { 7: 2.4, 1: 3, 8: 1.4 } },
  wide: { 7: { 1: 1.4, 5: 3.6, 9: 2.4, 8: 1 }, 9: { 7: 2.4, 5: 3, 8: 1.4 } },
};

/** Weights from word `from` to every word. With `causal`, later words are masked out. */
export function attentionWeights(from: number, ending: Ending, causal: boolean): number[] {
  const row = { ...BASE[from], ...BY_ENDING[ending][from] };
  const scores = sentence(ending).map((_, to) => {
    if (causal && to > from) return -Infinity;
    // Reading left to right, "it" arrives before "tired" or "wide", so the ending cannot help yet.
    if (causal && from === 7 && (to === 1 || to === 5)) return 2.6;
    return to === from ? 1.5 : (row[to] ?? 0);
  });
  return softmax(scores);
}
