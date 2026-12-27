/**
 * Scroll state shared with the render loop. Deliberately not React state: it changes
 * every frame, and useFrame reads it directly so scrolling never re-renders components.
 */
export const CHAPTER_COUNT = 7;

export const stage = {
  /** Scroll progress through each chapter's pinned story, 0 to 1. */
  target: new Array<number>(CHAPTER_COUNT).fill(0),
  /** The same, eased by the render loop. */
  story: new Array<number>(CHAPTER_COUNT).fill(0),
  /** How far each chapter has scrolled into place, 0 to 1. The first is always in place. */
  arrive: [1, 0, 0, 0, 0, 0, 0],
  /** How far each chapter's experiment has scrolled into place, 0 to 1. */
  lab: new Array<number>(CHAPTER_COUNT).fill(0),
  /** Eased camera position along the journey, measured in chapters. */
  travel: 0,
  /** Set to jump to the scroll position without easing. */
  snap: true,
  drag: { x: 0, y: 0 },
  pointer: { x: 0, y: 0 },
  reduced: false,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (v: number, from: number, to: number) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
