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
        <div className="h-[3px] bg-line/50"><div ref={bar} className="h-full origin-left scale-x-0 bg-cyan" /></div>
        <div className="flex items-center justify-between gap-4 px-[clamp(1.25rem,5vw,5rem)] py-3">
          <button type="button" onClick={() => goToChapter(0)} className="min-h-11 whitespace-nowrap text-lg font-bold tracking-tight [font-stretch:115%]" aria-label="Inside the LLM, return to the beginning">Inside the LLM</button>
          <div className="flex items-center gap-1">
            <p className="mr-1 whitespace-nowrap text-sm text-muted min-[900px]:mr-6 min-[900px]:text-base" aria-live="polite"><span className="tabular-nums max-[420px]:sr-only">{active + 1}/{CHAPTERS.length}</span> <span className="max-[350px]:sr-only">{CHAPTERS[active].name}</span></p>
            <button type="button" onClick={() => set({ glossary: "" })} className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-2 font-semibold hover:text-cyan">
              <BookOpen size={20} aria-hidden /><span className="max-[899px]:sr-only">Glossary</span>
            </button>
            <button type="button" onClick={() => menu.current?.showModal()} className="flex size-11 items-center justify-center rounded-lg min-[900px]:hidden" aria-label="Chapters"><Menu size={22} aria-hidden /></button>
          </div>
        </div>
      </header>

      <nav aria-label="Chapters" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 min-[900px]:block">
        <ol>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" aria-current={i === active ? "step" : undefined} onClick={() => goToChapter(i)} className="group flex h-9 w-full items-center justify-end gap-3">
                <span className="rounded bg-ink/80 px-2 text-sm font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{c.name}</span>
                <span className={`h-[3px] rounded-full transition-all ${i === active ? "w-8 bg-cyan" : i < active ? "w-4 bg-blue" : "w-4 bg-[#4a5795] group-hover:bg-text"}`} />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <dialog ref={menu} aria-label="Chapters" className="h-dvh w-screen bg-ink p-5 backdrop:bg-ink">
        <div className="flex justify-end"><button type="button" onClick={() => menu.current?.close()} className="flex size-11 items-center justify-center" aria-label="Close"><X aria-hidden /></button></div>
        <ol className="mt-6 grid gap-2">
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" aria-current={i === active ? "step" : undefined} className={`display w-full py-2.5 text-left text-3xl ${i === active ? "text-cyan" : ""}`} onClick={() => { menu.current?.close(); goToChapter(i); }}>{i + 1}. {c.name}</button>
            </li>
          ))}
        </ol>
      </dialog>
    </div>
  );
}
