"use client";
import { attentionWeights, sentence, type Ending } from "@/lib/attention";
import { useLab } from "@/lib/store";
import { Panel, percent } from "../ui/Panel";
import { Term } from "../ui/Term";
import { Chapter } from "./Chapter";

const ENDINGS: Ending[] = ["tired", "wide"];

export function AttentionScene() {
  const attention = useLab((s) => s.attention);
  const set = useLab((s) => s.set);
  const { from, ending, causal } = attention;
  const words = sentence(ending);
  const weights = attentionWeights(from, ending, causal);
  const top = weights.map((w, i) => ({ w, i })).filter(({ i }) => i !== from).sort((a, b) => b.w - a.w)[0];
  const change = (patch: Partial<typeof attention>) => set({ attention: { ...attention, ...patch } });

  let reading = top.w > 0 ? `“${words[from]}” draws most on “${words[top.i]}”.` : `“${words[from]}” comes first, so it can only look at itself.`;
  if (from === 7) {
    reading = causal
      ? `Reading left to right, “it” arrives before “${ending}”. The animal and the street look equally likely.`
      : ending === "tired"
        ? "Animals get tired and streets don't. “It” draws most on “animal”."
        : "Streets are wide. Change one word, and “it” now draws most on “street”.";
  }

  return (
    <Chapter index={3}>
      <Panel
        title="Change one word"
        intro="Choose a word to see where it looks. Then change the ending and watch “it” switch sides."
        note={<>We chose the scores behind these <Term name="Attention weight">weights</Term> to show the idea; the percentages are calculated from them with real <Term name="Softmax">softmax</Term>. In a trained model, many attention heads run at once and their patterns are often hard to interpret.</>}
      >
        <div role="group" aria-label="Sentence ending" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-medium">…because it was</span>
          {ENDINGS.map((e) => <button key={e} type="button" className="btn" aria-pressed={e === ending} onClick={() => change({ ending: e })}>{e}</button>)}
        </div>
        <div role="group" aria-label="Words in the sentence" className="flex flex-wrap gap-1.5">
          {words.map((w, i) => (
            <button
              key={i} type="button" aria-pressed={i === from} onClick={() => change({ from: i })}
              className={`min-w-12 rounded-lg border px-2.5 py-2 transition-colors text-center leading-tight ${i === from ? "border-amber bg-amber text-ink" : "border-line text-text hover:border-edge"}`}
              style={i === from ? undefined : { background: `rgb(242 179 61 / ${Math.min(0.42, weights[i] * 0.75)})` }}
            >
              <span className="block font-semibold">{w}</span>
              <span className="text-xs">{causal && i > from ? "hidden" : percent(weights[i])}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="font-medium">{reading}</p>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className="mt-0.5 shrink-0" checked={causal} onChange={(e) => change({ causal: e.target.checked })} />
          <span>Only look back <span className="block text-sm text-muted">Models that write text, such as chatbots, can only attend to earlier tokens. Some other Transformers look both ways.</span></span>
        </label>
      </Panel>
    </Chapter>
  );
}
