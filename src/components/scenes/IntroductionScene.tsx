"use client";
import { useState } from "react";
import { followersOfThe, LESSONS } from "@/lib/learning";
import { useLab } from "@/lib/store";
import { Bar, Panel, percent } from "../ui/Panel";
import { Term } from "../ui/Term";
import { Chapter } from "./Chapter";

export function IntroductionScene() {
  const [read, setRead] = useState<number[]>([]);
  const set = useLab((s) => s.set);
  const feed = (i: number) => {
    setRead([...read, i]);
    set({ feed: { text: LESSONS[i], run: (useLab.getState().feed?.run ?? 0) + 1 } });
  };
  const learned = followersOfThe(read);
  return (
    <Chapter index={0}>
      <Panel
        title="Teach it a pattern"
        intro="Feed in sentences and see what the model comes to expect after the word “the”."
        note={<>These counts are real, and they show how patterns come from text. An LLM doesn&apos;t keep a tally like this. It adjusts its <Term name="Parameter">parameters</Term> until its guesses fit the text.</>}
      >
        <div className="flex flex-wrap gap-2">
          {LESSONS.map((s, i) => (
            <button key={s} type="button" className="btn" disabled={read.includes(i)} onClick={() => feed(i)}>{s}</button>
          ))}
        </div>
        <div aria-live="polite" className="grid gap-2">
          <p className="font-semibold">After “the”, expect:</p>
          {learned.length === 0 && <p className="text-muted">Nothing yet. Choose a sentence to begin.</p>}
          {learned.map((f, i) => <Bar key={f.word} label={f.word} value={f.share} text={percent(f.share)} strong={i === 0} />)}
        </div>
        {read.length > 0 && <button type="button" className="btn justify-self-start" onClick={() => setRead([])}>Forget everything</button>}
      </Panel>
    </Chapter>
  );
}
