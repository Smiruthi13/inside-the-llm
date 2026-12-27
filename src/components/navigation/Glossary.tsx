"use client";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { CHAPTERS } from "@/data/chapters";
import { GLOSSARY } from "@/data/glossary";
import { goToChapter } from "@/lib/journey";
import { useLab } from "@/lib/store";

export function Glossary() {
  const open = useLab((s) => s.glossary);
  const set = useLab((s) => s.set);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open === null) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) el.showModal();
    if (open) el.querySelector(`[data-term="${open}"]`)?.scrollIntoView({ block: "center" });
  }, [open]);

  const close = () => set({ glossary: null });
  return (
    <dialog
      ref={dialog} data-ui aria-labelledby="glossary-title" onClose={close}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      className="ml-auto h-dvh w-[min(30rem,100vw)] overscroll-contain border-l border-line bg-deep"
    >
      <div className="p-6">
        <div className="sticky top-0 -mx-6 -mt-6 flex items-center justify-between bg-deep px-6 py-4">
          <h2 id="glossary-title" className="display text-2xl">Glossary</h2>
          <button type="button" onClick={close} className="flex size-11 items-center justify-center" aria-label="Close glossary"><X aria-hidden /></button>
        </div>
        <dl className="grid gap-1">
          {GLOSSARY.map((g) => (
            <div key={g.term} data-term={g.term} className={`-mx-3 rounded-lg p-3 ${g.term === open ? "bg-[#1b2862]" : ""}`}>
              <dt className="font-bold">{g.term}</dt>
              <dd className="text-muted">{g.meaning} <button type="button" className="text-cyan underline underline-offset-4" onClick={() => { close(); goToChapter(g.chapter); }}>See “{CHAPTERS[g.chapter].name}”</button></dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
