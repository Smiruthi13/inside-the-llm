"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";
import { CHAPTERS } from "@/data/chapters";
import { stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { RecapCard } from "../ui/RecapCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);
ScrollTrigger.config({ ignoreMobileResize: true });

let settle: ReturnType<typeof setTimeout> | undefined;
/** Experiments grow and shrink as they are used, which moves every chapter below them. */
const remeasure = () => {
  clearTimeout(settle);
  settle = setTimeout(() => ScrollTrigger.refresh(), 200);
};

/** Splits a heading so its words can arrive one at a time, the way a model writes. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((w, i) => (
    <span key={i}><span className="word">{w}</span> </span>
  ));
}

type Props = { index: number; children: ReactNode };

/**
 * One stop on the journey: a pinned, scroll-scrubbed story, then an experiment.
 * Scroll progress goes to `stage`, which the 3D exhibit reads every frame.
 */
export function Chapter({ index, children }: Props) {
  const root = useRef<HTMLElement>(null);
  const story = useRef<HTMLDivElement>(null);
  const lab = useRef<HTMLDivElement>(null);
  const { id, name, beats } = CHAPTERS[index];

  useGSAP(
    () => {
      const section = root.current!;
      const track = (key: "arrive" | "lab", trigger: Element) =>
        ScrollTrigger.create({
          trigger, start: "top bottom", end: "top top",
          onUpdate: (self) => { stage[key][index] = self.progress; },
          onRefresh: (self) => { stage[key][index] = self.progress; },
        });

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        section.classList.add("is-pinned");
        if (index > 0) track("arrive", section);
        const save = (self: ScrollTrigger) => { stage.target[index] = self.progress; };
        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: story.current, start: "top top", end: () => `+=${window.innerHeight * beats.length * 0.85}`,
            pin: true, scrub: 0.5, invalidateOnRefresh: true, onUpdate: save, onRefresh: save,
          },
        });
        gsap.utils.toArray<HTMLElement>(".beat", story.current).forEach((el, k) => {
          const words = el.querySelectorAll(".word");
          const body = el.querySelector(".beat-body");
          if (k > 0) {
            timeline
              .set(el, { opacity: 1 }, k + 0.02)
              .fromTo(words, { opacity: 0, yPercent: 35 }, { opacity: 1, yPercent: 0, duration: 0.12, stagger: { amount: 0.16 } }, k + 0.02)
              // The newest word carries the mark, as it would for a model writing one token at a time.
              .fromTo(words, { color: "#f2b33d" }, { color: "#eeebe4", duration: 0.08, stagger: { amount: 0.16 } }, k + 0.08)
              .fromTo(body, { opacity: 0 }, { opacity: 1, duration: 0.14 }, k + 0.16);
          }
          if (k < beats.length - 1) timeline.to(el, { opacity: 0, y: -30, duration: 0.12 }, k + 0.86);
        });
        timeline.set({}, {}, beats.length);
        return () => section.classList.remove("is-pinned");
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (index > 0) track("arrive", section);
        gsap.utils.toArray<HTMLElement>(".beat", story.current).forEach((el, k) => {
          const show = () => { stage.target[index] = Math.min(1, (k + 0.8) / beats.length); };
          ScrollTrigger.create({ trigger: el, start: "top 60%", end: "bottom 60%", onEnter: show, onEnterBack: show });
        });
      });

      // On a phone, hide the part of the experiment that would cover the scene it controls.
      mm.add("(max-width: 899px) and (min-height: 560px)", () => {
        const panel = lab.current!.firstElementChild as HTMLElement;
        const cut = (self: ScrollTrigger) => panel.style.setProperty("--cut", `${self.progress * (self.end - self.start) - 24}px`);
        ScrollTrigger.create({ trigger: panel, start: "top 45%", end: "bottom 45%", onUpdate: cut, onRefresh: cut });
        return () => panel.style.removeProperty("--cut");
      });

      let height = lab.current!.offsetHeight;
      const watch = new ResizeObserver(() => {
        const now = lab.current?.offsetHeight ?? height;
        if (now !== height) remeasure();
        height = now;
      });
      watch.observe(lab.current!);

      track("lab", lab.current!);
      ScrollTrigger.create({
        trigger: section, start: "top center", end: "bottom center",
        onToggle: (self) => { if (self.isActive) useLab.getState().set({ active: index }); },
      });
      return () => watch.disconnect();
    },
    { scope: root },
  );

  const Title = index === 0 ? "h1" : "h2";
  return (
    <section ref={root} id={id} tabIndex={-1} aria-label={name} className="relative z-10">
      <div ref={story} className="story">
        {beats.map((b, k) => (
          <div key={k} className="beat">
            {k === 0 ? (
              <Title aria-label={b.title} className={`display ${index === 0 ? "text-[clamp(3rem,7vw,7.5rem)]" : "text-[clamp(2.1rem,4vw,4.25rem)]"}`}>
                <Words text={b.title} />
              </Title>
            ) : (
              <h3 aria-label={b.title} className="display text-[clamp(1.8rem,3vw,3.25rem)]"><Words text={b.title} /></h3>
            )}
            <p className="beat-body mt-6 max-w-[32rem]! text-[clamp(1.05rem,1.3vw,1.25rem)] leading-relaxed text-muted">{b.body}</p>
          </div>
        ))}
      </div>
      <div ref={lab} className="lab">
        {children}
        <RecapCard chapter={index} />
      </div>
    </section>
  );
}
