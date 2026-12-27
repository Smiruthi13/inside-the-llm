"use client";
import { DIMENSIONS, nearest, VECTORS, WORDS } from "@/lib/embeddings";
import { useLab } from "@/lib/store";
import { Panel } from "../ui/Panel";
import { Term } from "../ui/Term";
import { Chapter } from "./Chapter";

export function EmbeddingsScene() {
  const word = useLab((s) => s.word);
  const set = useLab((s) => s.set);
  return (
    <Chapter index={2}>
      <Panel
        title="Visit a word"
        intro="Choose a word to see its numbers and the three words closest to it."
        note={<>We wrote these eight numbers by hand and gave each a readable name. In a real <Term name="Embedding">embedding</Term> the numbers are learned, there are far more of them, and most have no simple name. Similarity here is calculated from the numbers shown.</>}
      >
        <div role="group" aria-label="Words" className="flex flex-wrap gap-1.5">
          {WORDS.map((w) => (
            <button key={w} type="button" className="btn px-3! text-sm" aria-pressed={w === word} onClick={() => set({ word: w })}>{w}</button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="font-semibold">The numbers for “{word}”</p>
          <dl className="mt-3 grid grid-cols-4 gap-x-3 gap-y-2.5 text-sm">
            {DIMENSIONS.map((d, i) => {
              const v = VECTORS[word][i];
              return (
                <div key={d}>
                  <dt className="text-muted">{d}</dt>
                  <dd className="text-lg font-bold tabular-nums leading-tight">{v.toFixed(2)}</dd>
                  <span className="mt-1 block h-1.5 rounded-full bg-ink"><span className="block h-full origin-left rounded-full bg-violet transition-transform duration-300" style={{ transform: `scaleX(${v})` }} /></span>
                </div>
              );
            })}
          </dl>
          <p className="mt-5">
            <span className="font-semibold">Closest: </span>
            {nearest(word).map((n) => `${n.word} (${n.score.toFixed(2)})`).join(", ")}
            <span className="block text-sm text-muted">1.00 would mean pointing in exactly the same direction.</span>
          </p>
        </div>
      </Panel>
    </Chapter>
  );
}
