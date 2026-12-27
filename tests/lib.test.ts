import assert from "node:assert/strict";
import { test } from "node:test";
import { CHAPTERS } from "../src/data/chapters.ts";
import { RECAPS, ROUTE } from "../src/data/recaps.ts";
import { attentionWeights } from "../src/lib/attention.ts";
import { nearest, WORDS } from "../src/lib/embeddings.ts";
import { followersOfThe } from "../src/lib/learning.ts";
import { predict, sample, softmax, splitWords } from "../src/lib/tiny-model.ts";
import { DEFAULT_SENTENCE, DEFAULT_TOKENS, tokenize } from "../src/lib/tokenizer.ts";

const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test("bundled tokens match the real tokenizer", async () => {
  assert.deepEqual(await tokenize(DEFAULT_SENTENCE), DEFAULT_TOKENS);
});

test("special-token text is treated as ordinary text", async () => {
  const tokens = await tokenize("<|endoftext|>");
  assert.ok(tokens.length > 1);
});

test("predictions are probabilities, and temperature flattens them", () => {
  const words = splitWords("The cat sat on the");
  const cold = predict(words, 0.2);
  const hot = predict(words, 2);
  near(sum(cold.candidates.map((c) => c.prob)), 1);
  near(sum(hot.candidates.map((c) => c.prob)), 1);
  assert.equal(cold.seen, "pair");
  assert.ok(cold.candidates[0].prob > hot.candidates[0].prob);
});

test("unseen words fall back to overall frequency", () => {
  assert.equal(predict(["quantum"]).seen, "none");
  assert.equal(predict([]).seen, "none");
});

test("sampling covers both ends", () => {
  const { candidates } = predict(["the"]);
  assert.equal(sample(candidates, 0), 0);
  assert.equal(sample(candidates, 1), candidates.length - 1);
});

test("softmax survives large scores", () => near(sum(softmax([1000, 999, -1000])), 1));

test("attention weights sum to one and follow the ending", () => {
  for (const ending of ["tired", "wide"] as const)
    for (const causal of [true, false])
      for (let i = 0; i < 11; i++) near(sum(attentionWeights(i, ending, causal)), 1);
  const tired = attentionWeights(7, "tired", false);
  const wide = attentionWeights(7, "wide", false);
  assert.equal(tired.indexOf(Math.max(...tired)), 1);
  assert.equal(wide.indexOf(Math.max(...wide)), 5);
  assert.deepEqual(attentionWeights(7, "tired", true), attentionWeights(7, "wide", true));
  assert.equal(attentionWeights(3, "tired", true)[5], 0);
});

test("every word's nearest neighbour is in its own group", () => {
  const groups = [5, 5, 4, 4, 4].flatMap((n, g) => Array<number>(n).fill(g));
  for (const w of WORDS) assert.equal(groups[WORDS.indexOf(nearest(w, 1)[0].word)], groups[WORDS.indexOf(w)], w);
});

test("lesson counts", () => {
  assert.deepEqual(followersOfThe([0, 1]).map((f) => [f.word, f.count]), [["cat", 2], ["mouse", 1]]);
});

test("every chapter has a valid recap and a place on the route", () => {
  assert.equal(RECAPS.length, CHAPTERS.length);
  RECAPS.forEach((r, i) => {
    assert.ok(r.options[r.answer], CHAPTERS[i].name);
    assert.ok(ROUTE.some((stop) => stop.chapters.includes(i)), CHAPTERS[i].name);
  });
});
