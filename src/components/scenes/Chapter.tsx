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

      track("lab", lab.current!);
      ScrollTrigger.create({
        trigger: section, start: "top center", end: "bottom center",
        onToggle: (self) => { if (self.isActive) useLab.getState().set({ active: index }); },
      });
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
              <Title aria-label={b.title} className={`display ${index === 0 ? "text-[clamp(3.2rem,7.4vw,8rem)]" : "text-[clamp(2.1rem,4.4vw,4.6rem)]"}`}>
                <Words text={b.title} />
              </Title>
            ) : (
              <h3 aria-label={b.title} className="display text-[clamp(1.8rem,3.3vw,3.4rem)]"><Words text={b.title} /></h3>
            )}
            <p className="beat-body mt-5 max-w-[34rem]! text-[clamp(1.05rem,1.35vw,1.3rem)] text-muted">{b.body}</p>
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
