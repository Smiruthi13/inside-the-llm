"use client";
import { useEffect, useRef, useState } from "react";
import { useLab } from "@/lib/store";
import { DEFAULT_SENTENCE, MAX_INPUT, showToken, tokenColor, tokenize } from "@/lib/tokenizer";
import { Panel } from "../ui/Panel";
import { Term } from "../ui/Term";
import { Chapter } from "./Chapter";

const EXAMPLES = ["I love strawberries", "antidisestablishmentarianism", "नमस्ते दुनिया", "2 + 2 = 4 🙂"];

export function TokenizationScene() {
  const [text, setText] = useState(DEFAULT_SENTENCE);
  const [failed, setFailed] = useState(false);
  const tokens = useLab((s) => s.tokens);
  const set = useLab((s) => s.set);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    let stale = false;
    const timer = setTimeout(() => {
      tokenize(text)
        .then((next) => { if (!stale) { setFailed(false); set({ tokens: next }); } })
        .catch(() => { if (!stale) setFailed(true); });
    }, 200);
    return () => { stale = true; clearTimeout(timer); };
  }, [text, set]);

  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return (
    <Chapter index={1}>
      <Panel
        title="Break up your own sentence"
        intro="Type anything. The blocks beside this panel rebuild as you write, and you can click one to turn it over."
        note={<>This is a real tokenizer: o200k_base, the one used by GPT-4o. Other models use other <Term name="Vocabulary">vocabularies</Term> and would cut the same text differently. A dot marks a space.</>}
      >
        <div>
          <label htmlFor="token-text" className="mb-2 block font-semibold">Your text</label>
          <input id="token-text" className="field" value={text} maxLength={MAX_INPUT} autoComplete="off" onChange={(e) => setText(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((e) => <button key={e} type="button" className="btn text-sm" onClick={() => setText(e)}>{e}</button>)}
          </div>
        </div>
        {failed ? (
          <p role="alert">The tokenizer didn&apos;t download. Check your connection, then edit the text to try again.</p>
        ) : (
          <div>
            <p aria-live="polite" className="font-semibold">{tokens.length} {tokens.length === 1 ? "token" : "tokens"} from {words} {words === 1 ? "word" : "words"}</p>
            <ol className="mt-3 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto">
              {tokens.map((t, i) => (
                <li key={i} className="rounded-md px-2 py-1 text-center leading-tight text-ink" style={{ background: tokenColor(i) }}>
                  <span className="block font-bold">{showToken(t.text)}</span>
                  <span className="text-xs font-medium tabular-nums">{t.id}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Panel>
    </Chapter>
  );
}
