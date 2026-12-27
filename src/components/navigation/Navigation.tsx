"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, Menu, X } from "lucide-react";
import { useRef } from "react";
import { CHAPTERS } from "@/data/chapters";
import { goToChapter } from "@/lib/journey";
import { useLab } from "@/lib/store";

export function Navigation() {
  const active = useLab((s) => s.active);
  const set = useLab((s) => s.set);
  const bar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useGSAP(() => {
    const write = gsap.quickSetter(bar.current, "scaleX");
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => write(self.progress) });
  });

  return (
    <div data-ui>
      <header className="fixed inset-x-0 top-0 z-30 bg-linear-to-b from-ink from-55% to-transparent">
        <div className="h-0.5 bg-line"><div ref={bar} className="h-full origin-left scale-x-0 bg-text" /></div>
        <div className="flex items-center justify-between gap-3 px-[clamp(1.25rem,5vw,5rem)] py-3">
          <button type="button" onClick={() => goToChapter(0)} className="min-h-11 whitespace-nowrap text-lg font-semibold [font-stretch:115%]" aria-label="Inside the LLM, return to the beginning">Inside the LLM</button>
          <div className="flex items-center gap-1">
            <p className="mr-1 whitespace-nowrap text-sm text-muted min-[900px]:mr-6" aria-live="polite"><span className="max-[420px]:sr-only">{active + 1}/{CHAPTERS.length}</span> <span className="max-[350px]:sr-only">{CHAPTERS[active].name}</span></p>
            <button type="button" onClick={() => set({ glossary: "" })} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 font-medium transition-colors hover:bg-raised">
              <BookOpen size={18} strokeWidth={1.5} aria-hidden /><span className="max-[899px]:sr-only">Glossary</span>
            </button>
            <button type="button" onClick={() => menu.current?.showModal()} className="flex size-11 items-center justify-center rounded-lg min-[900px]:hidden" aria-label="Chapters"><Menu size={18} strokeWidth={1.5} aria-hidden /></button>
          </div>
        </div>
      </header>

      <nav aria-label="Chapters" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 min-[900px]:block">
        <ol>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" aria-current={i === active ? "step" : undefined} onClick={() => goToChapter(i)} className="group flex h-9 w-full items-center justify-end gap-3">
                <span className="rounded bg-raised px-2 py-1 text-sm font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{c.name}</span>
                <span className={`h-0.5 transition-colors ${i === active ? "w-6 bg-text" : i < active ? "w-3 bg-muted group-hover:bg-text" : "w-3 bg-edge group-hover:bg-text"}`} />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <dialog ref={menu} aria-label="Chapters" className="h-dvh w-screen bg-ink px-5 py-3 backdrop:bg-ink">
        <div className="flex justify-end"><button type="button" onClick={() => menu.current?.close()} className="flex size-11 items-center justify-center" aria-label="Close"><X size={18} strokeWidth={1.5} aria-hidden /></button></div>
        <ol className="mt-6 grid gap-2">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" aria-current={i === active ? "step" : undefined} className={`display w-full py-2 text-left text-3xl ${i === active ? "text-text" : "text-muted"}`} onClick={() => { menu.current?.close(); goToChapter(i); }}>{i + 1}. {c.name}</button>
            </li>
          ))}
        </ol>
      </dialog>
    </div>
  );
}
