import { splitWords } from "./tiny-model.ts";

/** Sentences a visitor can feed the model in chapter one. */
export const LESSONS = [
  "The cat drinks milk.",
  "The cat chases the mouse.",
  "The dog chases the cat.",
  "The bird sings at dawn.",
  "The cat sleeps.",
];

/** Counts what followed "the" in the sentences read so far. */
export function followersOfThe(read: number[]): { word: string; count: number; share: number }[] {
  const counts = new Map<string, number>();
  for (const i of read) {
    const words = splitWords(LESSONS[i]);
    words.forEach((w, k) => {
      if (words[k - 1] === "the") counts.set(w, (counts.get(w) ?? 0) + 1);
    });
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return [...counts]
    .map(([word, count]) => ({ word, count, share: count / total }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}
