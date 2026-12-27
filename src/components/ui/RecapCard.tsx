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
      <h3 className="text-2xl font-bold leading-tight tracking-tight">In short</h3>
      <p className="mt-3 text-xl font-semibold leading-snug">{takeaway}</p>
      <p className="mt-3 text-muted">{everyday}</p>

      <ol aria-label="The route through a model" className="mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm font-semibold">
        {ROUTE.map((r, i) => (
          <li key={r.name} aria-current={i === here ? "step" : undefined} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="h-0.5 w-3 bg-line" />}
            <span className={`rounded-md px-2 py-1 ${i === here ? "bg-cyan text-ink" : i < here ? "bg-[#1b2862]" : "text-muted"}`}>{r.name}</span>
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-2 border-t border-line pt-5">
        <p className="font-semibold">Quick check: {question}</p>
        {options.map((o, i) => (
          <button key={o} type="button" className="btn flex items-center justify-between gap-3 text-left" aria-pressed={choice === i} onClick={() => setChoice(i)}>
            {o}
            {choice === i && (i === answer ? <Check size={20} aria-hidden /> : <X size={20} aria-hidden />)}
          </button>
        ))}
        <p aria-live="polite" className="min-h-12 text-muted">
          {choice !== null && <><b className="text-text">{choice === answer ? "That's right." : "Not quite."}</b> {why}</>}
        </p>
      </div>
    </div>
  );
}
