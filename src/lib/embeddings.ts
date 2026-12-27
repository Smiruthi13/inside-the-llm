/**
 * Hand-made eight-number vectors with readable dimensions, so a beginner can see why
 * words end up near each other. Similarity and the 3D projection are computed from them.
 */
export const DIMENSIONS = ["human", "royal", "feminine", "animal", "food", "place", "vehicle", "size"] as const;

export const VECTORS: Record<string, number[]> = {
  king: [0.9, 0.95, 0.05, 0.05, 0.02, 0.1, 0.02, 0.5],
  queen: [0.9, 0.95, 0.95, 0.05, 0.02, 0.1, 0.02, 0.45],
  man: [0.95, 0.1, 0.05, 0.1, 0.02, 0.02, 0.02, 0.45],
  woman: [0.95, 0.1, 0.95, 0.1, 0.02, 0.02, 0.02, 0.4],
  child: [0.85, 0.02, 0.5, 0.42, 0.05, 0.05, 0.02, 0.2],
  cat: [0.12, 0.05, 0.45, 0.95, 0.05, 0.05, 0.02, 0.15],
  dog: [0.35, 0.03, 0.15, 0.9, 0.05, 0.05, 0.05, 0.25],
  lion: [0.05, 0.4, 0.2, 0.95, 0.02, 0.1, 0.02, 0.55],
  mouse: [0.02, 0.02, 0.35, 0.8, 0.35, 0.05, 0.02, 0.02],
  horse: [0.12, 0.2, 0.25, 0.9, 0.02, 0.1, 0.22, 0.65],
  apple: [0.02, 0.02, 0.1, 0.02, 0.98, 0.25, 0.02, 0.08],
  banana: [0.02, 0.02, 0.5, 0.15, 0.95, 0.02, 0.15, 0.12],
  bread: [0.35, 0.05, 0.15, 0.02, 0.85, 0.2, 0.02, 0.18],
  cheese: [0.15, 0.05, 0.3, 0.42, 0.85, 0.02, 0.02, 0.12],
  city: [0.35, 0.15, 0.2, 0.02, 0.1, 0.95, 0.25, 0.95],
  street: [0.2, 0.02, 0.1, 0.05, 0.08, 0.9, 0.4, 0.55],
  forest: [0.02, 0.05, 0.3, 0.42, 0.15, 0.92, 0.02, 0.9],
  house: [0.35, 0.1, 0.35, 0.05, 0.1, 0.9, 0.05, 0.55],
  car: [0.02, 0.05, 0.05, 0.02, 0.02, 0.1, 0.95, 0.35],
  train: [0.15, 0.05, 0.1, 0.02, 0.02, 0.3, 0.95, 0.85],
  bicycle: [0.38, 0.02, 0.2, 0.05, 0.02, 0.1, 0.8, 0.12],
  boat: [0.05, 0.08, 0.45, 0.2, 0.15, 0.15, 0.92, 0.5],
};

export const WORDS = Object.keys(VECTORS);

const AXES = [
  [-3.4, 1.2, 1],
  [-1.5, 1.8, 0.4],
  [-0.4, -1.3, 1.4],
  [-1.2, -3.6, -1],
  [3.8, -2.4, 1],
  [1, 3.4, -2.6],
  [4, 1.6, 0.8],
  [0.4, 0.9, -1.3],
];

const raw = WORDS.map((w) => [0, 1, 2].map((k) => VECTORS[w].reduce((sum, v, d) => sum + v * AXES[d][k], 0)));
const mean = [0, 1, 2].map((k) => raw.reduce((s, p) => s + p[k], 0) / raw.length);

/** Linear projection of the eight numbers down to three, centred on the origin. */
export const POSITIONS = raw.map((p) => p.map((v, k) => v - mean[k]) as [number, number, number]);

export function similarity(a: string, b: string): number {
  const [x, y] = [VECTORS[a], VECTORS[b]];
  const dot = x.reduce((s, v, i) => s + v * y[i], 0);
  return dot / (Math.hypot(...x) * Math.hypot(...y));
}

export const nearest = (word: string, count = 3) =>
  WORDS.filter((w) => w !== word)
    .map((w) => ({ word: w, score: similarity(word, w) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
