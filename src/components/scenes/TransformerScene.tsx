"use client";
import { useLab, type Part } from "@/lib/store";
import { Panel } from "../ui/Panel";
import { Chapter } from "./Chapter";

const PARTS: { id: Part; name: string; text: string }[] = [
  { id: "attention", name: "Self-attention", text: "The blue plate. Every token gathers information from the others, weighted by relevance. This is the only place where tokens exchange anything." },
  { id: "feedforward", name: "Feed-forward", text: "The violet boxes. The same small neural network handles each token separately. Much of what a model has picked up in training is thought to be stored here." },
  { id: "shortcut", name: "Shortcut", text: "The pink loop. A token's earlier numbers skip past each step and are added back afterwards. Each layer adjusts the token instead of replacing it, which makes deep stacks trainable." },
];

const LAYERS = [
  "It works directly on the embeddings, before any context has been mixed in.",
  "It receives tokens that already carry some context from the first layer.",
  "Its input has been refined twice, so it can combine richer patterns.",
  "Its output goes to a final step that scores every possible next token.",
];

export function TransformerScene() {
  const { layer, part } = useLab((s) => s.transformer);
  const set = useLab((s) => s.set);
  return (
    <Chapter index={4}>
      <Panel
        title="Open up a layer"
        intro="Pick a layer, then a part inside it. You can also click the model itself, or drag to turn it."
        note={<>A conceptual drawing, not the plan of any particular model. It leaves out position information, normalisation and multiple attention heads. Every layer has the same structure but its own learned parameters.</>}
      >
        <div role="group" aria-label="Layer" className="grid grid-cols-4 gap-2">
          {LAYERS.map((_, i) => (
            <button key={i} type="button" className="btn px-1!" aria-pressed={layer === i} onClick={() => set({ transformer: { layer: i, part } })}>Layer {i + 1}</button>
          ))}
        </div>
        <p aria-live="polite">Layer {layer + 1}. {LAYERS[layer]}</p>
        <div className="grid gap-2">
          {PARTS.map((p) => (
            <div key={p.id}>
              <button type="button" className="btn w-full text-left" aria-expanded={part === p.id} aria-pressed={part === p.id} onClick={() => set({ transformer: { layer, part: part === p.id ? null : p.id } })}>{p.name}</button>
              {part === p.id && <p className="px-1 pt-2 text-muted">{p.text}</p>}
            </div>
          ))}
        </div>
      </Panel>
    </Chapter>
  );
}
