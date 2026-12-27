"use client";
import { useState } from "react";
import { useLab } from "@/lib/store";
import { Bar, Panel, percent } from "../ui/Panel";
import { Term } from "../ui/Term";
import { Chapter } from "./Chapter";

const CLAIMS = [
  { text: "Sydney is the capital of Australia.", why: "False. The capital is Canberra. Sydney is written about far more often, which makes this an easy mistake to generate." },
  { text: "An octopus has three hearts.", why: "True. Two pump blood through the gills and one serves the rest of the body." },
  { text: "The Great Wall of China is easily seen from the Moon with the naked eye.", why: "False. It's a popular myth, repeated in plenty of text a model might learn from." },
];

const MEMO = "My name is Asha and I am allergic to peanuts . I like hiking and old films . What snack should I pack ?".split(" ");
const FACT = MEMO.indexOf("peanuts");

function FluentQuiz() {
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <div className="grid gap-2">
      <p className="font-medium">All three read well. Which one is true?</p>
      {CLAIMS.map((c, i) => (
        <button key={c.text} type="button" className="btn text-left" aria-pressed={choice === i} data-result={choice !== i ? undefined : c.why.startsWith("True") ? "right" : "wrong"} onClick={() => setChoice(i)}>{c.text}</button>
      ))}
      <p aria-live="polite" className="text-muted">{choice === null ? "You can't tell from the writing. You need to know, or check." : CLAIMS[choice].why}</p>
    </div>
  );
}

function SkewedData() {
  const [she, setShe] = useState(8);
  return (
    <div className="grid gap-3">
      <label htmlFor="skew" className="font-medium">Of 10 training sentences about a nurse, {she} say “she”</label>
      <input id="skew" type="range" min={0} max={10} value={she} onChange={(e) => setShe(Number(e.target.value))} />
      <p>The model completes “The nurse said that…”</p>
      <Bar label="she" value={she / 10} text={percent(she / 10)} strong={she >= 5} />
      <Bar label="he" value={1 - she / 10} text={percent(1 - she / 10)} strong={she < 5} />
      <p className="text-muted">A model that counts will repeat the lean in its data, whatever is true of any actual nurse. LLMs learn differently but can inherit <Term name="Bias">bias</Term> the same way.</p>
    </div>
  );
}

function SmallWindow() {
  const size = useLab((s) => s.windowSize);
  const set = useLab((s) => s.set);
  const cut = MEMO.length - size;
  return (
    <div className="grid gap-3">
      <label htmlFor="window" className="font-medium">The model can see the last {size} words</label>
      <input id="window" type="range" min={6} max={MEMO.length} value={size} onChange={(e) => set({ windowSize: Number(e.target.value) })} />
      <p className="text-lg leading-relaxed">
        {MEMO.map((w, i) => (
          <span key={i} className={i < cut ? "text-[#87837a] line-through" : i === FACT ? "font-semibold text-amber" : ""}>{/^[.?]$/.test(w) ? "" : " "}{w}</span>
        ))}
      </p>
      <p aria-live="polite" className="text-muted">
        {FACT < cut ? "The allergy is outside the window. The model could suggest peanuts and have no sign that anything is wrong." : "The allergy is inside the window, so the model has a chance to use it."}
      </p>
      <p className="text-sm text-muted">Real <Term name="Context window">context windows</Term> hold thousands of tokens or more, but the edge is still there.</p>
    </div>
  );
}

const TABS = [
  { name: "Fluent or true", View: FluentQuiz },
  { name: "Skewed data", View: SkewedData },
  { name: "Small window", View: SmallWindow },
];

export function LimitationsScene() {
  const [tab, setTab] = useState(0);
  const { View } = TABS[tab];
  return (
    <Chapter index={6}>
      <Panel
        title="Find the cracks"
        intro="Three small tests of what a language model can't promise."
        note="Use LLMs for drafts, ideas and explanations. For facts, health, law or money, check a source you trust."
      >
        <div role="group" aria-label="Choose a test" className="grid grid-cols-3 gap-2">
          {TABS.map((t, i) => <button key={t.name} type="button" className="btn px-2! text-sm leading-tight" aria-pressed={i === tab} onClick={() => setTab(i)}>{t.name}</button>)}
        </div>
        <View />
      </Panel>
    </Chapter>
  );
}
