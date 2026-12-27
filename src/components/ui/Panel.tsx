import type { ReactNode } from "react";

export function Panel({ title, intro, children, note }: { title: string; intro: string; children: ReactNode; note: ReactNode }) {
  return (
    <div data-ui className="panel">
      <h3 className="text-2xl font-bold leading-tight tracking-tight">{title}</h3>
      <p className="mt-2 text-muted">{intro}</p>
      <div className="mt-5 grid gap-5">{children}</div>
      <p className="mt-5 border-t border-line pt-4 text-sm text-muted">{note}</p>
    </div>
  );
}

/** A labelled horizontal bar. `value` runs from 0 to 1. */
export function Bar({ label, value, text, strong = false }: { label: ReactNode; value: number; text: string; strong?: boolean }) {
  return (
    <div className="grid grid-cols-[6.2rem_1fr_3.4rem] items-center gap-3 text-[0.95rem]">
      <span className="truncate font-semibold">{label}</span>
      <span className="h-3 overflow-hidden rounded-full bg-ink">
        <span className={`block h-full origin-left rounded-full transition-transform duration-300 ${strong ? "bg-cyan" : "bg-blue"}`} style={{ transform: `scaleX(${value})` }} />
      </span>
      <span className="text-right tabular-nums text-muted">{text}</span>
    </div>
  );
}

export const percent = (p: number) => (p > 0 && p < 0.01 ? "<1%" : `${Math.round(p * 100)}%`);
