"use client";
import { useEffect, useRef, useState } from "react";
import { useLab } from "@/lib/store";
import { CORPUS_SENTENCES, joinWords, predict, sample, splitWords, VOCAB_SIZE } from "@/lib/tiny-model";
import { percent, Panel } from "../ui/Panel";
import { Chapter } from "./Chapter";

const LIMIT = 16;
const START = "Once upon a time";

export function GenerationScene() {
  const [prompt, setPrompt] = useState(START);
  const [temperature, setTemperature] = useState(0.8);
  const [added, setAdded] = useState<string[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const set = useLab((s) => s.set);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const promptWords = splitWords(prompt);
  const words = [...promptWords, ...added];
  const { candidates, seen } = predict(words, temperature);
  const ended = /^[.!?]$/.test(added.at(-1) ?? "") || added.length >= LIMIT;
  const empty = promptWords.length === 0;
  const key = words.join(" ");

  useEffect(() => {
    set({ generation: { words: key ? key.split(" ") : [], promptLength: splitWords(prompt).length, candidates: predict(key ? key.split(" ") : [], temperature).candidates, picked } });
  }, [key, prompt, temperature, picked, set]);

  // Light up the choice first, then add it, so each step can be followed.
  const choose = (i: number) => {
    if (picked !== null || ended || empty) return;
    setPicked(i);
    timer.current = setTimeout(() => {
      setAdded((a) => [...a, candidates[i].word]);
      setPicked(null);
    }, 650);
  };
  const chooseRef = useRef(choose);
  useEffect(() => { chooseRef.current = choose; });

  useEffect(() => {
    if (!running || picked !== null || ended) return;
    const next = setTimeout(() => {
      const { candidates: options } = predict(key.split(" "), temperature);
      chooseRef.current(sample(options));
    }, 350);
    return () => clearTimeout(next);
  }, [running, picked, ended, key, temperature]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reset = () => {
    clearTimeout(timer.current);
    setAdded([]);
    setPicked(null);
    setRunning(false);
  };
  const busy = (running && !ended) || picked !== null;

  return (
    <Chapter index={5}>
      <Panel
        title="Write with a tiny model"
        intro="Start a sentence, then let the model continue it. You can also click any word below to choose for it."
        note={<>This is a real language model, and a microscopic one. It learned {VOCAB_SIZE} words from {CORPUS_SENTENCES} sentences by counting, and it sees only the last two words, so it often loses the thread. Its probabilities are genuine, but they are not those of ChatGPT or any other LLM.</>}
      >
        <div>
          <label htmlFor="prompt" className="mb-2 block font-semibold">Your prompt</label>
          <input id="prompt" className="field" value={prompt} maxLength={80} autoComplete="off" onChange={(e) => { reset(); setPrompt(e.target.value); }} />
        </div>
        <p aria-live="polite" className="min-h-14 text-xl font-semibold leading-snug">
          {empty ? <span className="text-base font-normal text-muted">Type a few words to begin. Try “The robot” or “In the evening”.</span> : (
            <>{prompt.trim()} <span className="text-cyan">{joinWords(["", ...added]).trim()}</span></>
          )}
        </p>
        {!empty && !ended && (
          <div>
            <p className="mb-2 font-semibold">{seen === "none" ? `It has never read “${words.at(-1)}”, so it falls back on its most common words:` : "What could come next:"}</p>
            <ul className="grid gap-1">
              {candidates.slice(0, 5).map((c, i) => (
                <li key={c.word}>
                  <button type="button" disabled={busy} onClick={() => choose(i)} className={`grid w-full grid-cols-[5.5rem_1fr_3rem] items-center gap-3 rounded-lg px-2 py-1.5 text-left ${picked === i ? "bg-blue" : "hover:enabled:bg-[#17225a]"}`}>
                    <span className="truncate font-semibold">{c.word}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-ink"><span className="block h-full origin-left rounded-full bg-cyan transition-transform duration-300" style={{ transform: `scaleX(${c.prob})` }} /></span>
                    <span className="text-right tabular-nums">{percent(c.prob)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {candidates.length > 5 && <p className="mt-1 px-2 text-sm text-muted">and {candidates.length - 5} less likely</p>}
          </div>
        )}
        {ended && <p>{added.length >= LIMIT ? "Stopped at the length limit." : "The model chose a full stop, so the sentence is finished."} Start over and it may write something else.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-main" disabled={busy || ended || empty} onClick={() => choose(sample(candidates))}>Next token</button>
          {running && !ended
            ? <button type="button" className="btn" onClick={() => setRunning(false)}>Pause</button>
            : <button type="button" className="btn" disabled={busy || ended || empty} onClick={() => setRunning(true)}>Finish the sentence</button>}
          <button type="button" className="btn" disabled={added.length === 0 && picked === null} onClick={reset}>Start over</button>
        </div>
        <div>
          <label htmlFor="temperature" className="flex justify-between font-semibold"><span>Temperature</span><span className="tabular-nums">{temperature.toFixed(1)}</span></label>
          <input id="temperature" type="range" min={0.1} max={2} step={0.1} value={temperature} onChange={(e) => setTemperature(Number(e.target.value))} />
          <p className="flex justify-between text-sm text-muted"><span>Predictable</span><span>Adventurous</span></p>
        </div>
      </Panel>
    </Chapter>
  );
}
