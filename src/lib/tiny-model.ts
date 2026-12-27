import { CORPUS } from "../data/corpus.ts";

/**
 * A real, microscopic language model. It counts which word follows each word and
 * each pair of words in CORPUS, then turns those counts into probabilities.
 * No neural network, no attention: only next-token prediction is the same idea.
 */
export type Candidate = { word: string; logit: number; prob: number };
export type Prediction = { candidates: Candidate[]; seen: "pair" | "word" | "none" };

type Counts = Map<string, Map<string, number>>;

const add = (table: Counts, key: string, next: string) => {
  const row = table.get(key) ?? new Map<string, number>();
  row.set(next, (row.get(next) ?? 0) + 1);
  table.set(key, row);
};

const singles = new Map<string, number>();
const afterWord: Counts = new Map();
const afterPair: Counts = new Map();

for (const line of CORPUS) {
  const words = line.split(" ");
  words.forEach((word, i) => {
    singles.set(word, (singles.get(word) ?? 0) + 1);
    if (i > 0) add(afterWord, words[i - 1], word);
    if (i > 1) add(afterPair, `${words[i - 2]} ${words[i - 1]}`, word);
  });
}

export const VOCAB_SIZE = singles.size;
export const CORPUS_SENTENCES = CORPUS.length;

export const splitWords = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}']+|[.!?]/gu) ?? [];

const normalise = (row: Map<string, number>) => {
  let total = 0;
  row.forEach((n) => (total += n));
  return new Map([...row].map(([w, n]) => [w, n / total]));
};

export function softmax(logits: number[], temperature = 1): number[] {
  const scaled = logits.map((l) => l / temperature);
  const max = Math.max(...scaled);
  const exp = scaled.map((l) => Math.exp(l - max));
  const sum = exp.reduce((a, b) => a + b, 0);
  return exp.map((e) => e / sum);
}

/** Every possible next word, most likely first. Uses only the last two words. */
export function predict(words: string[], temperature = 1): Prediction {
  const last = words.at(-1) ?? "";
  const one = afterWord.get(last);
  const two = afterPair.get(`${words.at(-2) ?? ""} ${last}`);

  let dist: Map<string, number>;
  let seen: Prediction["seen"];
  if (one) {
    dist = normalise(one);
    seen = "word";
    if (two) {
      const pair = normalise(two);
      dist = new Map([...dist].map(([w, p]) => [w, 0.2 * p + 0.8 * (pair.get(w) ?? 0)]));
      seen = "pair";
    }
  } else {
    dist = normalise(singles);
    seen = "none";
  }

  const entries = [...dist].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const logits = entries.map(([, p]) => Math.log(p));
  const probs = softmax(logits, temperature);
  return { seen, candidates: entries.map(([word], i) => ({ word, logit: logits[i], prob: probs[i] })) };
}

export function sample(candidates: Candidate[], random = Math.random()): number {
  let acc = 0;
  for (let i = 0; i < candidates.length; i++) {
    acc += candidates[i].prob;
    if (random < acc) return i;
  }
  return candidates.length - 1;
}

export const joinWords = (words: string[]) => words.join(" ").replace(/ ([.!?])/g, "$1");
