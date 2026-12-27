"use client";
import { goToChapter } from "@/lib/journey";

const STEPS = [
  { chapter: 1, name: "Split", text: "Your text is cut into tokens, and each token becomes an ID." },
  { chapter: 2, name: "Place", text: "Each ID is swapped for an embedding, a list of numbers that carries meaning." },
  { chapter: 3, name: "Connect", text: "Attention lets each token gather context from the others." },
  { chapter: 4, name: "Refine", text: "Layer after layer repeats that, sharpening the numbers each time." },
  { chapter: 5, name: "Predict", text: "The model scores every possible next token, and one is chosen." },
];

export function Outro() {
  return (
    <section aria-labelledby="outro" className="relative z-10 bg-ink px-[clamp(1.25rem,5vw,5rem)] pb-16 pt-28">
      <h2 id="outro" className="display max-w-[12ch] [text-wrap-style:auto]! text-[clamp(2.1rem,4.4vw,4.75rem)]">From your words to its reply</h2>
      <ol className="mt-16 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s.name} className="border-t border-edge pt-4">
            <button type="button" onClick={() => goToChapter(s.chapter)} className="title text-left underline decoration-transparent underline-offset-4 transition-colors hover:decoration-text">{i + 1}. {s.name}</button>
            <p className="mt-2 text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-16 max-w-[46rem] text-[clamp(1.2rem,1.9vw,1.7rem)] font-medium leading-snug">
        Then the new token joins your text and the steps run again, until the reply is complete. The result is likely text. Whether it is true is still for you to check.
      </p>
      <div className="mt-20 grid gap-10 border-t border-line pt-8 lg:grid-cols-[1fr_auto]">
        <div className="max-w-[46rem] text-muted">
          <h3 className="font-medium text-text">What was real here</h3>
          <p className="mt-2">The tokenizer is the one used by GPT-4o. The writing model in the generation chapter is real but tiny, and its probabilities are its own. The embeddings and attention scores were written by hand to illustrate the ideas. No large language model runs on this page, and nothing you typed was sent anywhere.</p>
        </div>
        <button type="button" className="btn btn-main self-start" onClick={() => goToChapter(0)}>Return to the beginning</button>
      </div>
    </section>
  );
}
