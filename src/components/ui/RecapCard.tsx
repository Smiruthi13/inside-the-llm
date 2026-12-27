"use client";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { RECAPS, ROUTE } from "@/data/recaps";

/** Closes a chapter: where we are, the one thing to remember, and a quick check. */
export function RecapCard({ chapter }: { chapter: number }) {
  const [choice, setChoice] = useState<number | null>(null);
  const { takeaway, everyday, question, options, answer, why } = RECAPS[chapter];
  const here = ROUTE.findIndex((r) => r.chapters.includes(chapter));
  return (
    <div data-ui className="panel">
      <h3 className="font-medium text-muted">In short</h3>
      <p className="title mt-2">{takeaway}</p>
      <p className="mt-3 text-muted">{everyday}</p>

      <ol aria-label="The route through a model" className="mt-6 grid grid-cols-3 gap-x-2 gap-y-4 text-sm">
        {ROUTE.map((r, i) => (
          <li key={r.name} aria-current={i === here ? "step" : undefined} className={`border-t-2 pt-2 ${i === here ? "border-amber font-medium text-text" : i < here ? "border-edge text-text" : "border-line text-muted"}`}>{r.name}</li>
        ))}
      </ol>

      <div className="mt-6 grid gap-2 border-t border-line pt-6">
        <p className="mb-1 font-medium">Quick check: {question}</p>
        {options.map((o, i) => (
          <button key={o} type="button" className="btn flex items-center justify-between gap-3 text-left" aria-pressed={choice === i} data-result={choice !== i ? undefined : i === answer ? "right" : "wrong"} onClick={() => setChoice(i)}>
            {o}
            {choice === i && (i === answer ? <Check size={18} strokeWidth={2} className="shrink-0 text-ok" aria-hidden /> : <X size={18} strokeWidth={2} className="shrink-0 text-bad" aria-hidden />)}
          </button>
        ))}
        <p aria-live="polite" className="mt-1 text-muted empty:hidden">
          {choice !== null && <><b className="text-text">{choice === answer ? "That's right." : "Not quite."}</b> {why}</>}
        </p>
      </div>
    </div>
  );
}
